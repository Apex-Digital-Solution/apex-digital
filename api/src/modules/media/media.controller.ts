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
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { AuthUser } from '../../common/decorators/auth.decorators';
import {
  CurrentUser,
  RequirePermission,
} from '../../common/decorators/auth.decorators';
import {
  MediaListQueryDto,
  UpdateMediaDto,
  UploadMediaDto,
} from './dto/media.dto';
import { MediaService } from './media.service';

@ApiTags('Admin · Media')
@Controller('admin/media')
export class MediaController {
  constructor(private readonly media: MediaService) {}

  @Get()
  @RequirePermission('media', 'view')
  list(@Query() query: MediaListQueryDto) {
    return this.media.list(query);
  }

  @Get(':id')
  @RequirePermission('media', 'view')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.media.findOne(id);
  }

  @Post()
  @RequirePermission('media', 'create')
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: UploadMediaDto })
  @ApiOperation({
    summary: 'Upload an image (re-encoded, EXIF stripped, max 2560px)',
  })
  upload(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body() body: Record<string, unknown>,
    @CurrentUser() user: AuthUser,
  ) {
    const str = (v: unknown) => (typeof v === 'string' ? v.trim() : undefined);
    return this.media.upload(file, user.id, {
      en: str(body.altEn),
      my: str(body.altMy),
    });
  }

  @Patch(':id')
  @RequirePermission('media', 'update')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMediaDto) {
    return this.media.update(id, dto);
  }

  @Delete(':id')
  @RequirePermission('media', 'delete')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.media.remove(id);
  }
}
