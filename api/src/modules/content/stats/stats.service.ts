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
import { CreateStatDto, UpdateStatDto } from './stats.dto';

@Injectable()
export class StatsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: ContentListQueryDto) {
    const where: Prisma.StatWhereInput = {
      ...publishedWhere(query.published),
      ...localizedSearch(['label'], query.search),
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.stat.findMany({
        where,
        orderBy: listOrder(query.sort),
        ...skipTake(query),
      }),
      this.prisma.stat.count({ where }),
    ]);
    return Paginated.of(data, total, query);
  }

  async findOne(id: number) {
    return assertFound(
      await this.prisma.stat.findUnique({ where: { id } }),
      'Stat',
    );
  }

  async create(dto: CreateStatDto) {
    return this.prisma.stat.create({
      data: {
        ...plain<Prisma.StatUncheckedCreateInput>(dto),
        sortOrder: await nextSortOrder(this.prisma, 'stat'),
      },
    });
  }

  async update(id: number, dto: UpdateStatDto) {
    await this.findOne(id);
    return this.prisma.stat.update({
      where: { id },
      data: plain<Prisma.StatUncheckedUpdateInput>(dto),
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.stat.delete({ where: { id } });
    return { deleted: true };
  }

  reorder(ids: number[]) {
    return reorder(this.prisma, 'stat', ids);
  }
}
