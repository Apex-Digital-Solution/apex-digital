import { Injectable } from '@nestjs/common';
import { AuthUser } from '../../common/decorators/auth.decorators';
import {
  PERMISSION_MODULES,
  PermissionModule,
} from '../../common/permissions/permissions';
import { PrismaService } from '../../prisma/prisma.service';

const ALL_PERMISSIONS = (
  Object.keys(PERMISSION_MODULES) as PermissionModule[]
).flatMap((m) => PERMISSION_MODULES[m].actions.map((a) => `${m}:${a}`));

/** Resolves the current, active user together with their effective permissions. */
@Injectable()
export class AuthUserLoader {
  constructor(private readonly prisma: PrismaService) {}

  async load(userId: number): Promise<AuthUser | null> {
    if (!Number.isInteger(userId)) return null;
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        isActive: true,
        role: {
          select: {
            id: true,
            name: true,
            isSystem: true,
            permissions: { select: { module: true, action: true } },
          },
        },
      },
    });
    if (!user || !user.isActive) return null;

    const isSuperAdmin = user.role.isSystem;
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      roleId: user.role.id,
      roleName: user.role.name,
      isSuperAdmin,
      permissions: isSuperAdmin
        ? ALL_PERMISSIONS
        : user.role.permissions.map((p) => `${p.module}:${p.action}`),
    };
  }
}
