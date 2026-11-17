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
import { CreateClientDto, UpdateClientDto } from './clients.dto';
import { ClientsService } from './clients.service';

@ApiTags('Admin · Clients')
@Controller('admin/clients')
export class ClientsController {
  constructor(private readonly clients: ClientsService) {}

  @Get()
  @RequirePermission('clients', 'view')
  list(@Query() query: ContentListQueryDto) {
    return this.clients.list(query);
  }

  @Get('options')
  @RequirePermission('projects', 'view')
  @ApiOperation({ summary: 'Lightweight list for pickers' })
  options() {
    return this.clients.options();
  }

  @Get(':id')
  @RequirePermission('clients', 'view')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.clients.findOne(id);
  }

  @Post()
  @RequirePermission('clients', 'create')
  create(@Body() dto: CreateClientDto) {
    return this.clients.create(dto);
  }

  @Patch('reorder')
  @RequirePermission('clients', 'update')
  @ApiOperation({ summary: 'Save display order' })
  reorder(@Body() dto: ReorderDto) {
    return this.clients.reorder(dto.ids);
  }

  @Patch(':id')
  @RequirePermission('clients', 'update')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateClientDto) {
    return this.clients.update(id, dto);
  }

  @Delete(':id')
  @RequirePermission('clients', 'delete')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.clients.remove(id);
  }
}
