import { Injectable } from '@nestjs/common';
import { plain } from '../../../common/utils/prisma-helpers';
import { Prisma } from '../../../generated/prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';
import { UpdateContactInfoDto } from './contact-info.dto';

@Injectable()
export class ContactInfoService {
  constructor(private readonly prisma: PrismaService) {}

  get() {
    return this.prisma.contactInfo.findUniqueOrThrow({ where: { id: 1 } });
  }

  update(dto: UpdateContactInfoDto) {
    return this.prisma.contactInfo.update({
      where: { id: 1 },
      data: plain<Prisma.ContactInfoUpdateInput>(dto),
    });
  }
}
