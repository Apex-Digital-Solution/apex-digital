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
import { CreateStatDto, UpdateStatDto } from './stats.dto';
import { StatsService } from './stats.service';

@ApiTags('Admin · Stats')
@Controller('admin/stats')
export class StatsController {
  constructor(private readonly stats: StatsService) {}

  @Get()
  @RequirePermission('stats', 'view')
  list(@Query() query: ContentListQueryDto) {
    return this.stats.list(query);
  }

  @Get(':id')
  @RequirePermission('stats', 'view')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.stats.findOne(id);
  }

  @Post()
  @RequirePermission('stats', 'create')
  create(@Body() dto: CreateStatDto) {
    return this.stats.create(dto);
  }

  @Patch('reorder')
  @RequirePermission('stats', 'update')
  @ApiOperation({ summary: 'Save display order' })
  reorder(@Body() dto: ReorderDto) {
    return this.stats.reorder(dto.ids);
  }

  @Patch(':id')
  @RequirePermission('stats', 'update')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateStatDto) {
    return this.stats.update(id, dto);
  }

  @Delete(':id')
  @RequirePermission('stats', 'delete')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.stats.remove(id);
  }
}
