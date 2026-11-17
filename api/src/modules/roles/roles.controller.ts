import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { AuthUser } from '../../common/decorators/auth.decorators';
import {
  CurrentUser,
  RequirePermission,
} from '../../common/decorators/auth.decorators';
import { PaginationQueryDto } from '../../common/dto/pagination';
import { CreateRoleDto, UpdateRoleDto } from './dto/role.dto';
import { RolesService } from './roles.service';

@ApiTags('Admin · Roles & Permissions')
@Controller('admin')
export class RolesController {
  constructor(private readonly roles: RolesService) {}

  @Get('permissions')
  @RequirePermission('roles', 'view')
  @ApiOperation({
    summary: 'Permission catalogue: every module and the actions it supports',
  })
  catalogue() {
    return this.roles.catalogue();
  }

  @Get('roles')
  @RequirePermission('roles', 'view')
  list(@Query() query: PaginationQueryDto) {
    return this.roles.list(query);
  }

  @Get('roles/options')
  @RequirePermission('users', 'view')
  @ApiOperation({ summary: 'All roles (id, name) for user-form pickers' })
  options() {
    return this.roles.options();
  }

  @Get('roles/:id')
  @RequirePermission('roles', 'view')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.roles.findOne(id);
  }

  @Post('roles')
  @RequirePermission('roles', 'create')
  create(@Body() dto: CreateRoleDto, @CurrentUser() actor: AuthUser) {
    return this.roles.create(dto, actor);
  }

  @Patch('roles/:id')
  @RequirePermission('roles', 'update')
  @ApiOperation({
    summary: 'Update a role; `permissions` replaces the full grant list',
  })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRoleDto,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.roles.update(id, dto, actor);
  }

  @Delete('roles/:id')
  @RequirePermission('roles', 'delete')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.roles.remove(id);
  }
}
