import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  Patch,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ApiCookieAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiTooManyRequestsResponse,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { CookieOptions, Request, Response } from 'express';
import type { AuthUser } from '../../common/decorators/auth.decorators';
import {
  Authenticated,
  CurrentUser,
  Public,
} from '../../common/decorators/auth.decorators';
import { REFRESH_COOKIE } from './auth.constants';
import { AuthService, IssuedTokens } from './auth.service';
import {
  AuthUserResponse,
  ChangePasswordDto,
  LoginDto,
  TokenResponse,
  UpdateProfileDto,
} from './dto/auth.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  private readonly cookieBase: CookieOptions;
  private readonly allowedOrigins: string[];

  constructor(
    private readonly auth: AuthService,
    config: ConfigService,
  ) {
    const prefix = config
      .getOrThrow<string>('API_PREFIX')
      .replace(/^\/|\/$/g, '');
    this.cookieBase = {
      httpOnly: true,
      secure: config.get<boolean>('COOKIE_SECURE'),
      sameSite: config.get<'strict' | 'lax' | 'none'>('COOKIE_SAMESITE'),
      domain: config.get<string>('COOKIE_DOMAIN') || undefined,
      // the cookie is only ever sent to the auth endpoints
      path: `/${prefix}/auth`,
    };
    this.allowedOrigins = config
      .getOrThrow<string>('CORS_ORIGINS')
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean);
  }

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('login')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Sign in; returns an access token and sets the refresh cookie',
  })
  @ApiOkResponse({ type: TokenResponse })
  @ApiTooManyRequestsResponse({
    description: 'More than 5 attempts per minute from this IP',
  })
  async login(
    @Body() dto: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.respond(res, await this.auth.login(dto, this.meta(req)));
  }

  @Public()
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @Post('refresh')
  @HttpCode(200)
  @ApiCookieAuth(REFRESH_COOKIE)
  @ApiOperation({
    summary: 'Rotate the refresh cookie and get a new access token',
  })
  @ApiOkResponse({ type: TokenResponse })
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    this.assertTrustedOrigin(req);
    try {
      return this.respond(
        res,
        await this.auth.refresh(this.cookie(req), this.meta(req)),
      );
    } catch (err) {
      res.clearCookie(REFRESH_COOKIE, this.cookieBase);
      throw err;
    }
  }

  @Public()
  @Post('logout')
  @HttpCode(200)
  @ApiCookieAuth(REFRESH_COOKIE)
  @ApiOperation({
    summary: 'End the current session and clear the refresh cookie',
  })
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    this.assertTrustedOrigin(req);
    await this.auth.logout(this.cookie(req));
    res.clearCookie(REFRESH_COOKIE, this.cookieBase);
    return { loggedOut: true };
  }

  @Authenticated()
  @Get('me')
  @ApiOperation({ summary: 'Current user with effective permissions' })
  @ApiOkResponse({ type: AuthUserResponse })
  me(@CurrentUser() user: AuthUser) {
    return this.auth.me(user.id);
  }

  @Authenticated()
  @Patch('me')
  @ApiOperation({ summary: 'Update own profile' })
  @ApiOkResponse({ type: AuthUserResponse })
  updateProfile(@CurrentUser() user: AuthUser, @Body() dto: UpdateProfileDto) {
    return this.auth.updateProfile(user.id, dto);
  }

  @Authenticated()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Patch('me/password')
  @ApiOperation({ summary: 'Change own password (signs out other devices)' })
  changePassword(
    @CurrentUser() user: AuthUser,
    @Body() dto: ChangePasswordDto,
    @Req() req: Request,
  ) {
    return this.auth.changePassword(user.id, dto, this.cookie(req));
  }

  private respond(res: Response, tokens: IssuedTokens) {
    res.cookie(REFRESH_COOKIE, tokens.refreshToken, {
      ...this.cookieBase,
      expires: tokens.refreshExpiresAt,
    });
    return {
      accessToken: tokens.accessToken,
      expiresIn: tokens.expiresIn,
      user: tokens.user,
    };
  }

  private cookie(req: Request): string | undefined {
    const value = (req.cookies as Record<string, string> | undefined)?.[
      REFRESH_COOKIE
    ];
    return typeof value === 'string' && value.length <= 200 ? value : undefined;
  }

  /** Cookie-authenticated endpoints only accept browser calls from the admin origins (CSRF defence). */
  private assertTrustedOrigin(req: Request) {
    const origin = req.headers.origin;
    if (origin && !this.allowedOrigins.includes(origin))
      throw new ForbiddenException('Untrusted origin');
  }

  private meta(req: Request) {
    return { ip: req.ip, userAgent: req.headers['user-agent'] };
  }
}
