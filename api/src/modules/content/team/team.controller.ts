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
import { ContentListQueryDto } from '../../../common/dto/content-query.dto';
import { ReorderDto } from '../../../common/dto/pagination';
import { CreateTeamMemberDto, UpdateTeamMemberDto } from './team.dto';
import { TeamService } from './team.service';

@ApiTags('Admin · Team')
@Controller('admin/team')
export class TeamController {
  constructor(private readonly team: TeamService) {}

  @Get()
  @RequirePermission('team', 'view')
  list(@Query() query: ContentListQueryDto) {
    return this.team.list(query);
  }

  @Get(':id')
  @RequirePermission('team', 'view')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.team.findOne(id);
  }

  @Post()
  @RequirePermission('team', 'create')
  create(@Body() dto: CreateTeamMemberDto) {
    return this.team.create(dto);
  }

  @Patch('reorder')
  @RequirePermission('team', 'update')
  @ApiOperation({ summary: 'Save display order' })
  reorder(@Body() dto: ReorderDto) {
    return this.team.reorder(dto.ids);
  }

  @Patch(':id')
  @RequirePermission('team', 'update')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTeamMemberDto,
  ) {
    return this.team.update(id, dto);
  }

  @Delete(':id')
  @RequirePermission('team', 'delete')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.team.remove(id);
  }
}
