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
import { CreateServiceDto, UpdateServiceDto } from './services.dto';
import { ServicesService } from './services.service';

@ApiTags('Admin · Services')
@Controller('admin/services')
export class ServicesController {
  constructor(private readonly services: ServicesService) {}

  @Get()
  @RequirePermission('services', 'view')
  list(@Query() query: ContentListQueryDto) {
    return this.services.list(query);
  }

  @Get('options')
  @RequirePermission('projects', 'view')
  @ApiOperation({ summary: 'Lightweight list for pickers' })
  options() {
    return this.services.options();
  }

  @Get(':id')
  @RequirePermission('services', 'view')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.services.findOne(id);
  }

  @Post()
  @RequirePermission('services', 'create')
  create(@Body() dto: CreateServiceDto) {
    return this.services.create(dto);
  }

  @Patch('reorder')
  @RequirePermission('services', 'update')
  @ApiOperation({ summary: 'Save display order' })
  reorder(@Body() dto: ReorderDto) {
    return this.services.reorder(dto.ids);
  }

  @Patch(':id')
  @RequirePermission('services', 'update')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateServiceDto) {
    return this.services.update(id, dto);
  }

  @Delete(':id')
  @RequirePermission('services', 'delete')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.services.remove(id);
  }
}
