import {
  BadRequestException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { AuthUser } from '../../common/decorators/auth.decorators';
import { NEWEST_FIRST, Paginated, skipTake } from '../../common/dto/pagination';
import { assertFound } from '../../common/utils/prisma-helpers';
import { hashPassword } from '../../common/utils/password';
import { Prisma } from '../../generated/prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AuthService } from '../auth/auth.service';
import { CreateUserDto, UpdateUserDto, UserListQueryDto } from './dto/user.dto';

const USER_SELECT = {
  id: true,
  name: true,
  email: true,
  isActive: true,
  lockedUntil: true,
  lastLoginAt: true,
  createdAt: true,
  updatedAt: true,
  role: { select: { id: true, name: true, isSystem: true } },
} satisfies Prisma.UserSelect;

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auth: AuthService,
  ) {}

  async list(query: UserListQueryDto) {
    const where: Prisma.UserWhereInput = {
      ...(query.roleId ? { roleId: query.roleId } : {}),
      ...(query.search
        ? {
            OR: [
              { name: { contains: query.search } },
              { email: { contains: query.search } },
            ],
          }
        : {}),
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where,
        select: USER_SELECT,
        orderBy: NEWEST_FIRST,
        ...skipTake(query),
      }),
      this.prisma.user.count({ where }),
    ]);
    return Paginated.of(data, total, query);
  }

  async findOne(id: number) {
    return assertFound(
      await this.prisma.user.findUnique({ where: { id }, select: USER_SELECT }),
      'User',
    );
  }

  async create(dto: CreateUserDto, actor: AuthUser) {
    await this.assertAssignableRole(dto.roleId, actor);
    return this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        passwordHash: await hashPassword(dto.password),
        roleId: dto.roleId,
        isActive: dto.isActive ?? true,
      },
      select: USER_SELECT,
    });
  }

  async update(id: number, dto: UpdateUserDto, actor: AuthUser) {
    const target = await this.findOne(id);
    this.assertCanManage(target.role.isSystem, actor);

    if (id === actor.id) {
      if (dto.isActive === false)
        throw new BadRequestException('You cannot deactivate your own account');
      if (dto.roleId && dto.roleId !== target.role.id)
        throw new BadRequestException('You cannot change your own role');
    }
    if (dto.roleId && dto.roleId !== target.role.id)
      await this.assertAssignableRole(dto.roleId, actor);

    const losingSuperAdmin =
      target.role.isSystem &&
      target.isActive &&
      (dto.isActive === false ||
        (dto.roleId !== undefined && dto.roleId !== target.role.id));
    if (losingSuperAdmin) await this.assertNotLastSuperAdmin(id);

    const updated = await this.prisma.user.update({
      where: { id },
      data: {
        name: dto.name,
        email: dto.email,
        roleId: dto.roleId,
        isActive: dto.isActive,
        ...(dto.password
          ? { passwordHash: await hashPassword(dto.password) }
          : {}),
      },
      select: USER_SELECT,
    });

    // A password reset or deactivation ends the user's existing sessions.
    if (dto.password || dto.isActive === false)
      await this.auth.revokeAllForUser(id);
    return updated;
  }

  async unlock(id: number, actor: AuthUser) {
    const target = await this.findOne(id);
    this.assertCanManage(target.role.isSystem, actor);
    return this.prisma.user.update({
      where: { id },
      data: { lockedUntil: null, failedLoginCount: 0 },
      select: USER_SELECT,
    });
  }

  async remove(id: number, actor: AuthUser) {
    if (id === actor.id)
      throw new BadRequestException('You cannot delete your own account');
    const target = await this.findOne(id);
    this.assertCanManage(target.role.isSystem, actor);
    if (target.role.isSystem && target.isActive)
      await this.assertNotLastSuperAdmin(id);
    await this.prisma.user.delete({ where: { id } });
    return { deleted: true };
  }

  /** Only a Super Admin may create, edit or delete Super Admin accounts. */
  private assertCanManage(targetIsSuperAdmin: boolean, actor: AuthUser) {
    if (targetIsSuperAdmin && !actor.isSuperAdmin) {
      throw new ForbiddenException(
        'Only a Super Admin can manage Super Admin accounts',
      );
    }
  }

  private async assertAssignableRole(roleId: number, actor: AuthUser) {
    const role = await this.prisma.role.findUnique({ where: { id: roleId } });
    if (!role) throw new BadRequestException('Role does not exist');
    if (role.isSystem && !actor.isSuperAdmin) {
      throw new ForbiddenException(
        'Only a Super Admin can assign the Super Admin role',
      );
    }
  }

  private async assertNotLastSuperAdmin(excludingUserId: number) {
    const others = await this.prisma.user.count({
      where: {
        id: { not: excludingUserId },
        isActive: true,
        role: { isSystem: true },
      },
    });
    if (others === 0)
      throw new BadRequestException(
        'At least one active Super Admin must remain',
      );
  }
}
