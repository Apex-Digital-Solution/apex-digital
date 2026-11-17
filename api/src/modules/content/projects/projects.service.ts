import { Injectable } from '@nestjs/common';
import { publishedWhere } from '../../../common/dto/content-query.dto';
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
import {
  CreateProjectDto,
  ProjectListQueryDto,
  UpdateProjectDto,
} from './projects.dto';

const INCLUDE = {
  cover: { select: MEDIA_SELECT },
  service: { select: { id: true, slug: true, title: true } },
  client: { select: { id: true, name: true } },
} satisfies Prisma.ProjectInclude;

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: ProjectListQueryDto) {
    const where: Prisma.ProjectWhereInput = {
      ...publishedWhere(query.published),
      ...(query.serviceId ? { serviceId: query.serviceId } : {}),
      ...(query.clientId ? { clientId: query.clientId } : {}),
      ...localizedSearch(['title', 'summary'], query.search),
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.project.findMany({
        where,
        include: INCLUDE,
        orderBy: listOrder(query.sort),
        ...skipTake(query),
      }),
      this.prisma.project.count({ where }),
    ]);
    return Paginated.of(data, total, query);
  }

  async findOne(id: number) {
    return assertFound(
      await this.prisma.project.findUnique({ where: { id }, include: INCLUDE }),
      'Project',
    );
  }

  async create(dto: CreateProjectDto) {
    const slug = await resolveSlug(
      this.prisma,
      'project',
      dto.slug,
      dto.title.en,
    );
    return this.prisma.project.create({
      data: {
        ...plain<Prisma.ProjectUncheckedCreateInput>(dto),
        slug,
        sortOrder: await nextSortOrder(this.prisma, 'project'),
      },
      include: INCLUDE,
    });
  }

  async update(id: number, dto: UpdateProjectDto) {
    await this.findOne(id);
    return this.prisma.project.update({
      where: { id },
      data: plain<Prisma.ProjectUncheckedUpdateInput>(dto),
      include: INCLUDE,
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.project.delete({ where: { id } });
    return { deleted: true };
  }

  reorder(ids: number[]) {
    return reorder(this.prisma, 'project', ids);
  }
}
