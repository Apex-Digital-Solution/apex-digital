import { Injectable } from '@nestjs/common';
import {
  assertFound,
  MEDIA_SELECT,
  plain,
} from '../../../common/utils/prisma-helpers';
import { Prisma } from '../../../generated/prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';
import { UpdatePageDto, UpdateSectionDto } from './pages.dto';

const SECTION_INCLUDE = { image: { select: MEDIA_SELECT } } as const;

/**
 * Marketing pages and their content sections. Pages and section slots are created by
 * the seed (the website templates render known slots); the admin edits their content.
 */
@Injectable()
export class PagesService {
  constructor(private readonly prisma: PrismaService) {}

  list() {
    return this.prisma.page.findMany({
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
      include: {
        ogImage: { select: MEDIA_SELECT },
        _count: { select: { sections: true } },
      },
    });
  }

  async findOne(key: string) {
    return assertFound(
      await this.prisma.page.findUnique({
        where: { key },
        include: {
          ogImage: { select: MEDIA_SELECT },
          sections: {
            orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
            include: SECTION_INCLUDE,
          },
        },
      }),
      'Page',
    );
  }

  async update(key: string, dto: UpdatePageDto) {
    await this.findOne(key);
    await this.prisma.page.update({
      where: { key },
      data: plain<Prisma.PageUncheckedUpdateInput>(dto),
    });
    return this.findOne(key);
  }

  async updateSection(key: string, sectionKey: string, dto: UpdateSectionDto) {
    const page = await this.findOne(key);
    const section = assertFound(
      page.sections.find((s) => s.key === sectionKey),
      `Section "${sectionKey}"`,
    );
    return this.prisma.pageSection.update({
      where: { id: section.id },
      data: plain<Prisma.PageSectionUncheckedUpdateInput>(dto),
      include: SECTION_INCLUDE,
    });
  }
}
