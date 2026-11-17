import { Body, Controller, Get, Patch } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { RequirePermission } from '../../../common/decorators/auth.decorators';
import { UpdateSiteSettingsDto } from './settings.dto';
import { SettingsService } from './settings.service';

@ApiTags('Admin · Site Settings')
@Controller('admin/settings')
export class SettingsController {
  constructor(private readonly settings: SettingsService) {}

  @Get()
  @RequirePermission('settings', 'view')
  @ApiOperation({ summary: 'Brand, logo, colours and default SEO' })
  get() {
    return this.settings.get();
  }

  @Patch()
  @RequirePermission('settings', 'update')
  update(@Body() dto: UpdateSiteSettingsDto) {
    return this.settings.update(dto);
  }
}
