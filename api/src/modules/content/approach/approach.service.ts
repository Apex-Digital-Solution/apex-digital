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
import { CreateApproachStepDto, UpdateApproachStepDto } from './approach.dto';

@Injectable()
export class ApproachService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: ContentListQueryDto) {
    const where: Prisma.ApproachStepWhereInput = {
      ...publishedWhere(query.published),
      ...localizedSearch(['title', 'description'], query.search),
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.approachStep.findMany({
        where,
        orderBy: listOrder(query.sort),
        ...skipTake(query),
      }),
      this.prisma.approachStep.count({ where }),
    ]);
    return Paginated.of(data, total, query);
  }

  async findOne(id: number) {
    return assertFound(
      await this.prisma.approachStep.findUnique({ where: { id } }),
      'Approach step',
    );
  }

  async create(dto: CreateApproachStepDto) {
    return this.prisma.approachStep.create({
      data: {
        ...plain<Prisma.ApproachStepUncheckedCreateInput>(dto),
        sortOrder: await nextSortOrder(this.prisma, 'approachStep'),
      },
    });
  }

  async update(id: number, dto: UpdateApproachStepDto) {
    await this.findOne(id);
    return this.prisma.approachStep.update({
      where: { id },
      data: plain<Prisma.ApproachStepUncheckedUpdateInput>(dto),
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.approachStep.delete({ where: { id } });
    return { deleted: true };
  }

  reorder(ids: number[]) {
    return reorder(this.prisma, 'approachStep', ids);
  }
}
