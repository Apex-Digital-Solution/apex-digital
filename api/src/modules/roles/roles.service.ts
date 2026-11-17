import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { AuthUser } from '../../common/decorators/auth.decorators';
import {
  NEWEST_FIRST,
  Paginated,
  PaginationQueryDto,
  skipTake,
} from '../../common/dto/pagination';
import {
  isValidPermission,
  permissionCatalogue,
} from '../../common/permissions/permissions';
import { assertFound } from '../../common/utils/prisma-helpers';
import { Prisma } from '../../generated/prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CreateRoleDto,
  PermissionGrantDto,
  UpdateRoleDto,
} from './dto/role.dto';

const ROLE_SELECT = {
  id: true,
  name: true,
  description: true,
  isSystem: true,
  createdAt: true,
  updatedAt: true,
  permissions: {
    select: { module: true, action: true },
    orderBy: [{ module: 'asc' }, { action: 'asc' }],
  },
  _count: { select: { users: true } },
} satisfies Prisma.RoleSelect;

@Injectable()
export class RolesService {
  constructor(private readonly prisma: PrismaService) {}

  catalogue() {
    return permissionCatalogue();
  }

  async list(query: PaginationQueryDto) {
    const where: Prisma.RoleWhereInput = query.search
      ? { name: { contains: query.search } }
      : {};
    const [data, total] = await this.prisma.$transaction([
      this.prisma.role.findMany({
        where,
        select: ROLE_SELECT,
        orderBy: NEWEST_FIRST,
        ...skipTake(query),
      }),
      this.prisma.role.count({ where }),
    ]);
    return Paginated.of(data, total, query);
  }

  /** Lightweight list for role pickers. */
  options() {
    return this.prisma.role.findMany({
      select: { id: true, name: true, isSystem: true },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: number) {
    return assertFound(
      await this.prisma.role.findUnique({ where: { id }, select: ROLE_SELECT }),
      'Role',
    );
  }

  async create(dto: CreateRoleDto, actor: AuthUser) {
    const grants = this.normalise(dto.permissions, actor);
    return this.prisma.role.create({
      data: {
        name: dto.name,
        description: dto.description,
        permissions: { create: grants },
      },
      select: ROLE_SELECT,
    });
  }

  async update(id: number, dto: UpdateRoleDto, actor: AuthUser) {
    const role = await this.findOne(id);
    if (role.isSystem)
      throw new ForbiddenException('The Super Admin role cannot be modified');
    if (role.id === actor.roleId && !actor.isSuperAdmin) {
      throw new ForbiddenException(
        'You cannot change the permissions of your own role',
      );
    }
    const grants = dto.permissions
      ? this.normalise(dto.permissions, actor)
      : undefined;

    return this.prisma.$transaction(async (tx) => {
      if (grants) {
        await tx.rolePermission.deleteMany({ where: { roleId: id } });
        await tx.rolePermission.createMany({
          data: grants.map((g) => ({ ...g, roleId: id })),
        });
      }
      return tx.role.update({
        where: { id },
        data: { name: dto.name, description: dto.description },
        select: ROLE_SELECT,
      });
    });
  }

  async remove(id: number) {
    const role = await this.findOne(id);
    if (role.isSystem)
      throw new ForbiddenException('The Super Admin role cannot be deleted');
    if (role._count.users > 0) {
      throw new ConflictException(
        `Reassign the ${role._count.users} user(s) on this role before deleting it`,
      );
    }
    await this.prisma.role.delete({ where: { id } });
    return { deleted: true };
  }

  /** De-duplicates grants, validates them, and blocks privilege escalation. */
  private normalise(grants: PermissionGrantDto[], actor: AuthUser) {
    const unique = new Map<string, { module: string; action: string }>();
    for (const g of grants) {
      if (!isValidPermission(g.module, g.action)) {
        throw new BadRequestException(
          `"${g.action}" is not a valid action for module "${g.module}"`,
        );
      }
      const key = `${g.module}:${g.action}`;
      if (!actor.isSuperAdmin && !actor.permissions.includes(key)) {
        throw new ForbiddenException(
          `You cannot grant ${key} because you do not hold it`,
        );
      }
      unique.set(key, { module: g.module, action: g.action });
    }
    return [...unique.values()];
  }
}
