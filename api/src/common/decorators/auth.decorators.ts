import {
  applyDecorators,
  createParamDecorator,
  ExecutionContext,
  SetMetadata,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { PermissionAction, PermissionModule } from '../permissions/permissions';

export const IS_PUBLIC_KEY = 'auth:isPublic';
export const PERMISSION_KEY = 'auth:permission';

export interface AuthUser {
  id: number;
  email: string;
  name: string;
  roleId: number;
  roleName: string;
  isSuperAdmin: boolean;
  /** Granted `module:action` keys (all keys for Super Admin). */
  permissions: string[];
}

export interface RequiredPermission {
  module: PermissionModule;
  action: PermissionAction;
}

/** Opens a route to anonymous callers (website / auth endpoints). */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

/** Marks a route as authenticated without a specific permission. */
export const Authenticated = () =>
  applyDecorators(
    ApiBearerAuth(),
    ApiUnauthorizedResponse({ description: 'Missing or invalid access token' }),
  );

/** Requires the caller's role to hold `module:action`. Super Admin always passes. */
export const RequirePermission = (
  module: PermissionModule,
  action: PermissionAction,
) =>
  applyDecorators(
    SetMetadata(PERMISSION_KEY, {
      module,
      action,
    } satisfies RequiredPermission),
    ApiBearerAuth(),
    ApiUnauthorizedResponse({ description: 'Missing or invalid access token' }),
    ApiForbiddenResponse({
      description: `Requires permission ${module}:${action}`,
    }),
  );

export const CurrentUser = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): AuthUser =>
    ctx.switchToHttp().getRequest<Request & { user: AuthUser }>().user,
);
