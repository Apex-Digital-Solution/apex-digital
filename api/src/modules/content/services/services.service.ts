import { Injectable } from '@nestjs/common';
import {
  ContentListQueryDto,
  publishedWhere,
} from '../../../common/dto/content-query.dto';
import {
  listOrder,
  localizedSearch,
  Paginated,
  skipTake,
} from '../../../common/dto/pagination';
import {
  assertFound,
  MEDIA_SELECT,
  nextSortOrder,
  plain,
  reorder,
} from '../../../common/utils/prisma-helpers';
import { resolveSlug } from '../../../common/utils/unique-slug';
import { Prisma } from '../../../generated/prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';
import { CreateServiceDto, UpdateServiceDto } from './services.dto';

const INCLUDE = {
  image: { select: MEDIA_SELECT },
  _count: { select: { projects: true } },
} satisfies Prisma.ServiceInclude;

@Injectable()
export class ServicesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: ContentListQueryDto) {
    const where: Prisma.ServiceWhereInput = {
      ...publishedWhere(query.published),
      ...localizedSearch(['title', 'summary'], query.search),
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.service.findMany({
        where,
        include: INCLUDE,
        orderBy: listOrder(query.sort),
        ...skipTake(query),
      }),
      this.prisma.service.count({ where }),
    ]);
    return Paginated.of(data, total, query);
  }

  /** id + title for pickers (e.g. a project's service). */
  options() {
    return this.prisma.service.findMany({
      select: { id: true, slug: true, title: true },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async findOne(id: number) {
    return assertFound(
      await this.prisma.service.findUnique({ where: { id }, include: INCLUDE }),
      'Service',
    );
  }

  async create(dto: CreateServiceDto) {
    const slug = await resolveSlug(
      this.prisma,
      'service',
      dto.slug,
      dto.title.en,
    );
    return this.prisma.service.create({
      data: {
        ...plain<Prisma.ServiceUncheckedCreateInput>(dto),
        slug,
        sortOrder: await nextSortOrder(this.prisma, 'service'),
      },
      include: INCLUDE,
    });
  }

  async update(id: number, dto: UpdateServiceDto) {
    await this.findOne(id);
    return this.prisma.service.update({
      where: { id },
      data: plain<Prisma.ServiceUncheckedUpdateInput>(dto),
      include: INCLUDE,
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.service.delete({ where: { id } }); // projects keep existing (serviceId → null)
    return { deleted: true };
  }

  reorder(ids: number[]) {
    return reorder(this.prisma, 'service', ids);
  }
}
