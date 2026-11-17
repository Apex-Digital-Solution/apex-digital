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
import { RequirePermission } from '../../../common/decorators/auth.decorators';
import { ReorderDto } from '../../../common/dto/pagination';
import {
  CreateProjectDto,
  ProjectListQueryDto,
  UpdateProjectDto,
} from './projects.dto';
import { ProjectsService } from './projects.service';

@ApiTags('Admin · Projects')
@Controller('admin/projects')
export class ProjectsController {
  constructor(private readonly projects: ProjectsService) {}

  @Get()
  @RequirePermission('projects', 'view')
  list(@Query() query: ProjectListQueryDto) {
    return this.projects.list(query);
  }

  @Get(':id')
  @RequirePermission('projects', 'view')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.projects.findOne(id);
  }

  @Post()
  @RequirePermission('projects', 'create')
  create(@Body() dto: CreateProjectDto) {
    return this.projects.create(dto);
  }

  @Patch('reorder')
  @RequirePermission('projects', 'update')
  @ApiOperation({ summary: 'Save display order' })
  reorder(@Body() dto: ReorderDto) {
    return this.projects.reorder(dto.ids);
  }

  @Patch(':id')
  @RequirePermission('projects', 'update')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateProjectDto) {
    return this.projects.update(id, dto);
  }

  @Delete(':id')
  @RequirePermission('projects', 'delete')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.projects.remove(id);
  }
}
