import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ContactSubmissionDto } from './contact.dto';
import { NotificationService } from './notification.service';
import { TurnstileService } from './turnstile.service';

@Injectable()
export class ContactService {
  private readonly logger = new Logger(ContactService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly turnstile: TurnstileService,
    private readonly notifications: NotificationService,
  ) {}

  async submit(
    dto: ContactSubmissionDto,
    meta: { ip?: string; userAgent?: string },
  ) {
    // Honeypot: pretend success so bots learn nothing.
    if (dto.website) {
      this.logger.warn(`Honeypot triggered from ${meta.ip}`);
      return { received: true };
    }
    if (!(await this.turnstile.verify(dto.turnstileToken, meta.ip))) {
      throw new BadRequestException(
        'Human verification failed. Please try again.',
      );
    }

    const saved = await this.prisma.contactMessage.create({
      data: {
        name: dto.name,
        email: dto.email,
        phone: dto.phone,
        company: dto.company,
        service: dto.service,
        budget: dto.budget,
        message: dto.message,
        locale: dto.locale ?? 'en',
        ip: meta.ip?.slice(0, 64),
        userAgent: meta.userAgent?.slice(0, 255),
      },
    });
    this.notifications.notify(saved);
    return { received: true };
  }
}
