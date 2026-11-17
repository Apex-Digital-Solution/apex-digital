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
import { CreateTestimonialDto, UpdateTestimonialDto } from './testimonials.dto';

const INCLUDE = {
  avatar: { select: MEDIA_SELECT },
} satisfies Prisma.TestimonialInclude;

@Injectable()
export class TestimonialsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: ContentListQueryDto) {
    const search = query.search;
    const where: Prisma.TestimonialWhereInput = {
      ...publishedWhere(query.published),
      ...(search
        ? {
            OR: [
              { authorName: { contains: search } },
              { company: { contains: search } },
              ...(localizedSearch(['quote'], search).OR ?? []),
            ],
          }
        : {}),
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.testimonial.findMany({
        where,
        include: INCLUDE,
        orderBy: listOrder(query.sort),
        ...skipTake(query),
      }),
      this.prisma.testimonial.count({ where }),
    ]);
    return Paginated.of(data, total, query);
  }

  async findOne(id: number) {
    return assertFound(
      await this.prisma.testimonial.findUnique({
        where: { id },
        include: INCLUDE,
      }),
      'Testimonial',
    );
  }

  async create(dto: CreateTestimonialDto) {
    return this.prisma.testimonial.create({
      data: {
        ...plain<Prisma.TestimonialUncheckedCreateInput>(dto),
        sortOrder: await nextSortOrder(this.prisma, 'testimonial'),
      },
      include: INCLUDE,
    });
  }

  async update(id: number, dto: UpdateTestimonialDto) {
    await this.findOne(id);
    return this.prisma.testimonial.update({
      where: { id },
      data: plain<Prisma.TestimonialUncheckedUpdateInput>(dto),
      include: INCLUDE,
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.testimonial.delete({ where: { id } });
    return { deleted: true };
  }

  reorder(ids: number[]) {
    return reorder(this.prisma, 'testimonial', ids);
  }
}
