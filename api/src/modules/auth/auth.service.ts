import {
  BadRequestException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { randomUUID } from 'node:crypto';
import { AuthUser } from '../../common/decorators/auth.decorators';
import {
  getDummyHash,
  hashPassword,
  randomToken,
  sha256,
  verifyPassword,
} from '../../common/utils/password';
import { PrismaService } from '../../prisma/prisma.service';
import { AuthUserLoader } from './auth-user.loader';
import {
  AccessTokenPayload,
  JWT_AUDIENCE,
  JWT_ISSUER,
  LOCK_MINUTES,
  MAX_FAILED_LOGINS,
  REFRESH_REUSE_GRACE_MS,
} from './auth.constants';
import { ChangePasswordDto, LoginDto, UpdateProfileDto } from './dto/auth.dto';

export interface ClientMeta {
  ip?: string;
  userAgent?: string;
}

export interface IssuedTokens {
  accessToken: string;
  expiresIn: number;
  refreshToken: string;
  refreshExpiresAt: Date;
  user: AuthUser;
}

const INVALID_CREDENTIALS = 'Invalid email or password';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly refreshTtlMs: number;

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly loader: AuthUserLoader,
    config: ConfigService,
  ) {
    this.refreshTtlMs =
      config.getOrThrow<number>('REFRESH_TOKEN_TTL_DAYS') * 24 * 60 * 60 * 1000;
  }

  async login(dto: LoginDto, meta: ClientMeta): Promise<IssuedTokens> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) {
      await verifyPassword(await getDummyHash(), dto.password); // equalise timing
      throw new UnauthorizedException(INVALID_CREDENTIALS);
    }
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      throw new UnauthorizedException(
        `Too many failed attempts. Try again after ${user.lockedUntil.toISOString()}`,
      );
    }

    const ok = await verifyPassword(user.passwordHash, dto.password);
    if (!ok) {
      const failed = user.failedLoginCount + 1;
      const lock = failed >= MAX_FAILED_LOGINS;
      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginCount: lock ? 0 : failed,
          lockedUntil: lock
            ? new Date(Date.now() + LOCK_MINUTES * 60_000)
            : null,
        },
      });
      if (lock)
        this.logger.warn(
          `Account ${user.id} locked after ${MAX_FAILED_LOGINS} failed logins from ${meta.ip}`,
        );
      throw new UnauthorizedException(INVALID_CREDENTIALS);
    }
    if (!user.isActive)
      throw new UnauthorizedException('This account has been deactivated');

    await this.prisma.user.update({
      where: { id: user.id },
      data: { failedLoginCount: 0, lockedUntil: null, lastLoginAt: new Date() },
    });
    return this.issue(user.id, randomUUID(), meta);
  }

  async refresh(
    rawToken: string | undefined,
    meta: ClientMeta,
  ): Promise<IssuedTokens> {
    if (!rawToken) throw new UnauthorizedException('Missing refresh token');
    const record = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: sha256(rawToken) },
    });
    if (!record || record.expiresAt < new Date())
      throw new UnauthorizedException('Session expired');

    if (record.revokedAt) {
      // A rotated token was presented again. Shortly after rotation this is usually two
      // tabs refreshing at once; later it indicates theft, so the whole session dies.
      if (Date.now() - record.revokedAt.getTime() > REFRESH_REUSE_GRACE_MS) {
        await this.revokeFamily(record.familyId);
        this.logger.warn(
          `Refresh token reuse detected for user ${record.userId}; session revoked`,
        );
        throw new UnauthorizedException('Session expired');
      }
      return this.issue(record.userId, record.familyId, meta);
    }

    const rotated = await this.prisma.refreshToken.updateMany({
      where: { id: record.id, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    if (rotated.count === 0) return this.refresh(rawToken, meta); // lost a race: re-evaluate
    return this.issue(record.userId, record.familyId, meta);
  }

  async logout(rawToken: string | undefined) {
    if (!rawToken) return;
    const record = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: sha256(rawToken) },
    });
    if (record) await this.revokeFamily(record.familyId);
  }

  async me(userId: number): Promise<AuthUser> {
    const user = await this.loader.load(userId);
    if (!user) throw new UnauthorizedException();
    return user;
  }

  async updateProfile(userId: number, dto: UpdateProfileDto) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { name: dto.name },
    });
    return this.me(userId);
  }

  async changePassword(
    userId: number,
    dto: ChangePasswordDto,
    currentRawToken?: string,
  ) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
    });
    if (!(await verifyPassword(user.passwordHash, dto.currentPassword))) {
      throw new BadRequestException('Current password is incorrect');
    }
    if (dto.currentPassword === dto.newPassword) {
      throw new BadRequestException(
        'New password must differ from the current one',
      );
    }
    const keepHash = currentRawToken ? sha256(currentRawToken) : undefined;
    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: userId },
        data: { passwordHash: await hashPassword(dto.newPassword) },
      }),
      // sign out every other device
      this.prisma.refreshToken.deleteMany({
        where: {
          userId,
          ...(keepHash ? { NOT: { tokenHash: keepHash } } : {}),
        },
      }),
    ]);
    return { changed: true };
  }

  /** Ends all sessions of a user (used when an admin deactivates them or resets their password). */
  async revokeAllForUser(userId: number) {
    await this.prisma.refreshToken.deleteMany({ where: { userId } });
  }

  /**
   * Ends a session. Rows are deleted (not flagged) so `revokedAt` only ever means
   * "rotated" and the reuse grace window cannot resurrect a logged-out session.
   */
  private async revokeFamily(familyId: string) {
    await this.prisma.refreshToken.deleteMany({ where: { familyId } });
  }

  private async issue(
    userId: number,
    familyId: string,
    meta: ClientMeta,
  ): Promise<IssuedTokens> {
    const user = await this.loader.load(userId);
    if (!user) throw new UnauthorizedException('Account is not active');

    const payload: AccessTokenPayload = {
      sub: String(user.id),
      email: user.email,
      role: user.roleName,
    };
    const accessToken = await this.jwt.signAsync(payload, {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    });
    const { exp, iat } = this.jwt.decode<{ exp: number; iat: number }>(
      accessToken,
    );

    const refreshToken = randomToken();
    const refreshExpiresAt = new Date(Date.now() + this.refreshTtlMs);
    await this.prisma.refreshToken.create({
      data: {
        userId,
        familyId,
        tokenHash: sha256(refreshToken),
        expiresAt: refreshExpiresAt,
        ip: meta.ip?.slice(0, 64),
        userAgent: meta.userAgent?.slice(0, 255),
      },
    });
    // opportunistic clean-up of long-dead tokens for this user
    void this.prisma.refreshToken
      .deleteMany({
        where: { userId, expiresAt: { lt: new Date(Date.now() - 86_400_000) } },
      })
      .catch(() => undefined);

    return {
      accessToken,
      expiresIn: exp - iat,
      refreshToken,
      refreshExpiresAt,
      user,
    };
  }
}
