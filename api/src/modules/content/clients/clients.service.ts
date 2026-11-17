import { Injectable } from '@nestjs/common';
import {
  ContentListQueryDto,
  publishedWhere,
} from '../../../common/dto/content-query.dto';
import { listOrder, Paginated, skipTake } from '../../../common/dto/pagination';
import {
  assertFound,
  MEDIA_SELECT,
  nextSortOrder,
  plain,
  reorder,
} from '../../../common/utils/prisma-helpers';
import { Prisma } from '../../../generated/prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';
import { CreateClientDto, UpdateClientDto } from './clients.dto';

const INCLUDE = {
  logo: { select: MEDIA_SELECT },
  _count: { select: { projects: true } },
} satisfies Prisma.ClientInclude;

@Injectable()
export class ClientsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: ContentListQueryDto) {
    const where: Prisma.ClientWhereInput = {
      ...publishedWhere(query.published),
      ...(query.search ? { name: { contains: query.search } } : {}),
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.client.findMany({
        where,
        include: INCLUDE,
        orderBy: listOrder(query.sort),
        ...skipTake(query),
      }),
      this.prisma.client.count({ where }),
    ]);
    return Paginated.of(data, total, query);
  }

  options() {
    return this.prisma.client.findMany({
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: number) {
    return assertFound(
      await this.prisma.client.findUnique({ where: { id }, include: INCLUDE }),
      'Client',
    );
  }

  async create(dto: CreateClientDto) {
    return this.prisma.client.create({
      data: {
        ...plain<Prisma.ClientUncheckedCreateInput>(dto),
        sortOrder: await nextSortOrder(this.prisma, 'client'),
      },
      include: INCLUDE,
    });
  }

  async update(id: number, dto: UpdateClientDto) {
    await this.findOne(id);
    return this.prisma.client.update({
      where: { id },
      data: plain<Prisma.ClientUncheckedUpdateInput>(dto),
      include: INCLUDE,
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.client.delete({ where: { id } });
    return { deleted: true };
  }

  reorder(ids: number[]) {
    return reorder(this.prisma, 'client', ids);
  }
}
