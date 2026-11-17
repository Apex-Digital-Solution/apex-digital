import { Body, Controller, HttpCode, Post, Req } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiTooManyRequestsResponse,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request } from 'express';
import { Public } from '../../common/decorators/auth.decorators';
import { ContactSubmissionDto } from './contact.dto';
import { ContactService } from './contact.service';

@ApiTags('Public')
@Controller('public/contact')
export class ContactController {
  constructor(private readonly contact: ContactService) {}

  @Public()
  @Post()
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 10 * 60_000 } })
  @ApiOperation({
    summary: 'Submit the website contact form (Turnstile-protected)',
  })
  @ApiOkResponse({ schema: { example: { data: { received: true } } } })
  @ApiTooManyRequestsResponse({
    description: 'More than 5 submissions per 10 minutes from this IP',
  })
  submit(@Body() dto: ContactSubmissionDto, @Req() req: Request) {
    return this.contact.submit(dto, {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
  }
}
