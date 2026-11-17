import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import {
  AuthUser,
  PERMISSION_KEY,
  RequiredPermission,
} from '../decorators/auth.decorators';
import { permissionKey } from '../permissions/permissions';

/** Global guard: enforces `@RequirePermission(module, action)` after authentication. */
@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<
      RequiredPermission | undefined
    >(PERMISSION_KEY, [context.getHandler(), context.getClass()]);
    if (!required) return true;

    const user = context
      .switchToHttp()
      .getRequest<Request & { user?: AuthUser }>().user;
    if (!user) throw new ForbiddenException();
    if (user.isSuperAdmin) return true;
    if (
      user.permissions.includes(permissionKey(required.module, required.action))
    )
      return true;
    throw new ForbiddenException(
      `You do not have permission to ${required.action} ${required.module}`,
    );
  }
}
