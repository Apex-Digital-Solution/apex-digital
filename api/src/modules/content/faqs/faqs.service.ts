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
  nextSortOrder,
  plain,
  reorder,
} from '../../../common/utils/prisma-helpers';
import { Prisma } from '../../../generated/prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';
import { CreateFaqDto, UpdateFaqDto } from './faqs.dto';

@Injectable()
export class FaqsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: ContentListQueryDto) {
    const where: Prisma.FaqWhereInput = {
      ...publishedWhere(query.published),
      ...localizedSearch(['question', 'answer'], query.search),
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.faq.findMany({
        where,
        orderBy: listOrder(query.sort),
        ...skipTake(query),
      }),
      this.prisma.faq.count({ where }),
    ]);
    return Paginated.of(data, total, query);
  }

  async findOne(id: number) {
    return assertFound(
      await this.prisma.faq.findUnique({ where: { id } }),
      'FAQ',
    );
  }

  async create(dto: CreateFaqDto) {
    return this.prisma.faq.create({
      data: {
        ...plain<Prisma.FaqUncheckedCreateInput>(dto),
        sortOrder: await nextSortOrder(this.prisma, 'faq'),
      },
    });
  }

  async update(id: number, dto: UpdateFaqDto) {
    await this.findOne(id);
    return this.prisma.faq.update({
      where: { id },
      data: plain<Prisma.FaqUncheckedUpdateInput>(dto),
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.faq.delete({ where: { id } });
    return { deleted: true };
  }

  reorder(ids: number[]) {
    return reorder(this.prisma, 'faq', ids);
  }
}
