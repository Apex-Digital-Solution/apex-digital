import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { RequirePermission } from '../../common/decorators/auth.decorators';
import { MessageListQueryDto, UpdateMessageStatusDto } from './messages.dto';
import { MessagesService } from './messages.service';

@ApiTags('Admin · Messages')
@Controller('admin/messages')
export class MessagesController {
  constructor(private readonly messages: MessagesService) {}

  @Get()
  @RequirePermission('messages', 'view')
  list(@Query() query: MessageListQueryDto) {
    return this.messages.list(query);
  }

  @Get('counts')
  @RequirePermission('messages', 'view')
  @ApiOperation({
    summary: 'Number of messages per status (for the inbox badge)',
  })
  counts() {
    return this.messages.counts();
  }

  @Get(':id')
  @RequirePermission('messages', 'view')
  @ApiOperation({ summary: 'Read a message (marks NEW messages as READ)' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.messages.findOne(id);
  }

  @Patch(':id')
  @RequirePermission('messages', 'update')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMessageStatusDto,
  ) {
    return this.messages.updateStatus(id, dto);
  }

  @Delete(':id')
  @RequirePermission('messages', 'delete')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.messages.remove(id);
  }
}
