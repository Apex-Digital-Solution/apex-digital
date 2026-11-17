import { Injectable } from '@nestjs/common';
import { MEDIA_SELECT, plain } from '../../../common/utils/prisma-helpers';
import { Prisma } from '../../../generated/prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';
import { UpdateSiteSettingsDto } from './settings.dto';

export const SITE_SETTINGS_INCLUDE = {
  logo: { select: MEDIA_SELECT },
  footerLogo: { select: MEDIA_SELECT },
  favicon: { select: MEDIA_SELECT },
  ogImage: { select: MEDIA_SELECT },
} as const;

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  get() {
    return this.prisma.siteSettings.findUniqueOrThrow({
      where: { id: 1 },
      include: SITE_SETTINGS_INCLUDE,
    });
  }

  update(dto: UpdateSiteSettingsDto) {
    return this.prisma.siteSettings.update({
      where: { id: 1 },
      data: plain<Prisma.SiteSettingsUncheckedUpdateInput>(dto),
      include: SITE_SETTINGS_INCLUDE,
    });
  }
}
