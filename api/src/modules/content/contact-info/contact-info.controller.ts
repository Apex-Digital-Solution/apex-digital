import { Body, Controller, Get, Patch } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { RequirePermission } from '../../../common/decorators/auth.decorators';
import { UpdateContactInfoDto } from './contact-info.dto';
import { ContactInfoService } from './contact-info.service';

@ApiTags('Admin · Contact Info')
@Controller('admin/contact-info')
export class ContactInfoController {
  constructor(private readonly contactInfo: ContactInfoService) {}

  @Get()
  @RequirePermission('contact_info', 'view')
  @ApiOperation({
    summary:
      'Phones, e-mail, Telegram, Viber, Messenger ("Start Project") and social links',
  })
  get() {
    return this.contactInfo.get();
  }

  @Patch()
  @RequirePermission('contact_info', 'update')
  update(@Body() dto: UpdateContactInfoDto) {
    return this.contactInfo.update(dto);
  }
}
