import { Injectable } from '@nestjs/common';
import {
  localizedSearch,
  NEWEST_FIRST,
  Paginated,
  skipTake,
} from '../../../common/dto/pagination';
import {
  assertFound,
  MEDIA_SELECT,
  plain,
} from '../../../common/utils/prisma-helpers';
import { resolveSlug } from '../../../common/utils/unique-slug';
import { Prisma } from '../../../generated/prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';
import {
  BlogListQueryDto,
  CreateBlogPostDto,
  UpdateBlogPostDto,
} from './blog.dto';

const INCLUDE = {
  cover: { select: MEDIA_SELECT },
  author: { select: { id: true, name: true } },
} satisfies Prisma.BlogPostInclude;

@Injectable()
export class BlogService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: BlogListQueryDto) {
    const where: Prisma.BlogPostWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...localizedSearch(['title', 'excerpt'], query.search),
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.blogPost.findMany({
        where,
        include: INCLUDE,
        omit: { content: true }, // list rows don't need the article body
        orderBy: NEWEST_FIRST,
        ...skipTake(query),
      }),
      this.prisma.blogPost.count({ where }),
    ]);
    return Paginated.of(data, total, query);
  }

  async findOne(id: number) {
    return assertFound(
      await this.prisma.blogPost.findUnique({
        where: { id },
        include: INCLUDE,
      }),
      'Blog post',
    );
  }

  async create(dto: CreateBlogPostDto, authorId: number) {
    const slug = await resolveSlug(
      this.prisma,
      'blogPost',
      dto.slug,
      dto.title.en,
    );
    const status = dto.status ?? 'DRAFT';
    return this.prisma.blogPost.create({
      data: {
        ...plain<Prisma.BlogPostUncheckedCreateInput>(dto),
        slug,
        status,
        authorId,
        publishedAt: dto.publishedAt
          ? new Date(dto.publishedAt)
          : status === 'PUBLISHED'
            ? new Date()
            : null,
      },
      include: INCLUDE,
    });
  }

  async update(id: number, dto: UpdateBlogPostDto) {
    const current = await this.findOne(id);
    const publishingNow =
      dto.status === 'PUBLISHED' && !current.publishedAt && !dto.publishedAt;
    return this.prisma.blogPost.update({
      where: { id },
      data: {
        ...plain<Prisma.BlogPostUncheckedUpdateInput>(dto),
        ...(dto.publishedAt ? { publishedAt: new Date(dto.publishedAt) } : {}),
        ...(publishingNow ? { publishedAt: new Date() } : {}),
      },
      include: INCLUDE,
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.blogPost.delete({ where: { id } });
    return { deleted: true };
  }
}
