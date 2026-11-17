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
import { Prisma } from '../../../generated/prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';
import { CreateTeamMemberDto, UpdateTeamMemberDto } from './team.dto';

const INCLUDE = {
  photo: { select: MEDIA_SELECT },
} satisfies Prisma.TeamMemberInclude;

@Injectable()
export class TeamService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: ContentListQueryDto) {
    const where: Prisma.TeamMemberWhereInput = {
      ...publishedWhere(query.published),
      ...localizedSearch(['name', 'position'], query.search),
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.teamMember.findMany({
        where,
        include: INCLUDE,
        orderBy: listOrder(query.sort),
        ...skipTake(query),
      }),
      this.prisma.teamMember.count({ where }),
    ]);
    return Paginated.of(data, total, query);
  }

  async findOne(id: number) {
    return assertFound(
      await this.prisma.teamMember.findUnique({
        where: { id },
        include: INCLUDE,
      }),
      'Team member',
    );
  }

  async create(dto: CreateTeamMemberDto) {
    return this.prisma.teamMember.create({
      data: {
        ...plain<Prisma.TeamMemberUncheckedCreateInput>(dto),
        sortOrder: await nextSortOrder(this.prisma, 'teamMember'),
      },
      include: INCLUDE,
    });
  }

  async update(id: number, dto: UpdateTeamMemberDto) {
    await this.findOne(id);
    return this.prisma.teamMember.update({
      where: { id },
      data: plain<Prisma.TeamMemberUncheckedUpdateInput>(dto),
      include: INCLUDE,
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.teamMember.delete({ where: { id } });
    return { deleted: true };
  }

  reorder(ids: number[]) {
    return reorder(this.prisma, 'teamMember', ids);
  }
}
