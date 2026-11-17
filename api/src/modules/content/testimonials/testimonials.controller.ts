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
import { CreateTestimonialDto, UpdateTestimonialDto } from './testimonials.dto';
import { TestimonialsService } from './testimonials.service';

@ApiTags('Admin · Testimonials')
@Controller('admin/testimonials')
export class TestimonialsController {
  constructor(private readonly testimonials: TestimonialsService) {}

  @Get()
  @RequirePermission('testimonials', 'view')
  list(@Query() query: ContentListQueryDto) {
    return this.testimonials.list(query);
  }

  @Get(':id')
  @RequirePermission('testimonials', 'view')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.testimonials.findOne(id);
  }

  @Post()
  @RequirePermission('testimonials', 'create')
  create(@Body() dto: CreateTestimonialDto) {
    return this.testimonials.create(dto);
  }

  @Patch('reorder')
  @RequirePermission('testimonials', 'update')
  @ApiOperation({ summary: 'Save display order' })
  reorder(@Body() dto: ReorderDto) {
    return this.testimonials.reorder(dto.ids);
  }

  @Patch(':id')
  @RequirePermission('testimonials', 'update')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTestimonialDto,
  ) {
    return this.testimonials.update(id, dto);
  }

  @Delete(':id')
  @RequirePermission('testimonials', 'delete')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.testimonials.remove(id);
  }
}
