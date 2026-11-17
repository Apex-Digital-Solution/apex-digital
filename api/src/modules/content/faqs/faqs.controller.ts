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
import { CreateFaqDto, UpdateFaqDto } from './faqs.dto';
import { FaqsService } from './faqs.service';

@ApiTags('Admin · FAQs')
@Controller('admin/faqs')
export class FaqsController {
  constructor(private readonly faqs: FaqsService) {}

  @Get()
  @RequirePermission('faqs', 'view')
  list(@Query() query: ContentListQueryDto) {
    return this.faqs.list(query);
  }

  @Get(':id')
  @RequirePermission('faqs', 'view')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.faqs.findOne(id);
  }

  @Post()
  @RequirePermission('faqs', 'create')
  create(@Body() dto: CreateFaqDto) {
    return this.faqs.create(dto);
  }

  @Patch('reorder')
  @RequirePermission('faqs', 'update')
  @ApiOperation({ summary: 'Save display order' })
  reorder(@Body() dto: ReorderDto) {
    return this.faqs.reorder(dto.ids);
  }

  @Patch(':id')
  @RequirePermission('faqs', 'update')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateFaqDto) {
    return this.faqs.update(id, dto);
  }

  @Delete(':id')
  @RequirePermission('faqs', 'delete')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.faqs.remove(id);
  }
}
