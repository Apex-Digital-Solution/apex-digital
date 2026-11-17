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
import { CreateApproachStepDto, UpdateApproachStepDto } from './approach.dto';
import { ApproachService } from './approach.service';

@ApiTags('Admin · Approach Steps')
@Controller('admin/approach-steps')
export class ApproachController {
  constructor(private readonly approach: ApproachService) {}

  @Get()
  @RequirePermission('approach', 'view')
  list(@Query() query: ContentListQueryDto) {
    return this.approach.list(query);
  }

  @Get(':id')
  @RequirePermission('approach', 'view')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.approach.findOne(id);
  }

  @Post()
  @RequirePermission('approach', 'create')
  create(@Body() dto: CreateApproachStepDto) {
    return this.approach.create(dto);
  }

  @Patch('reorder')
  @RequirePermission('approach', 'update')
  @ApiOperation({ summary: 'Save display order' })
  reorder(@Body() dto: ReorderDto) {
    return this.approach.reorder(dto.ids);
  }

  @Patch(':id')
  @RequirePermission('approach', 'update')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateApproachStepDto,
  ) {
    return this.approach.update(id, dto);
  }

  @Delete(':id')
  @RequirePermission('approach', 'delete')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.approach.remove(id);
  }
}
