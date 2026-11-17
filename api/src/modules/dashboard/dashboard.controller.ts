import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { AuthUser } from '../../common/decorators/auth.decorators';
import {
  Authenticated,
  CurrentUser,
} from '../../common/decorators/auth.decorators';
import { DashboardService } from './dashboard.service';

@ApiTags('Admin · Dashboard')
@Controller('admin/dashboard')
export class DashboardController {
  constructor(private readonly dashboard: DashboardService) {}

  @Get()
  @Authenticated()
  @ApiOperation({
    summary:
      'Counts and recent inquiries (null where the user lacks view permission)',
  })
  summary(@CurrentUser() user: AuthUser) {
    return this.dashboard.summary(user);
  }
}
