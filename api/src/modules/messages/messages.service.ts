import { Injectable } from '@nestjs/common';
import { NEWEST_FIRST, Paginated, skipTake } from '../../common/dto/pagination';
import { assertFound } from '../../common/utils/prisma-helpers';
import { Prisma } from '../../generated/prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { MessageListQueryDto, UpdateMessageStatusDto } from './messages.dto';

/** Admin inbox for website inquiries. */
@Injectable()
export class MessagesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: MessageListQueryDto) {
    const s = query.search;
    const where: Prisma.ContactMessageWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(s
        ? {
            OR: [
              { name: { contains: s } },
              { email: { contains: s } },
              { company: { contains: s } },
              { message: { contains: s } },
            ],
          }
        : {}),
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.contactMessage.findMany({
        where,
        orderBy: NEWEST_FIRST,
        ...skipTake(query),
      }),
      this.prisma.contactMessage.count({ where }),
    ]);
    return Paginated.of(data, total, query);
  }

  async counts() {
    const grouped = await this.prisma.contactMessage.groupBy({
      by: ['status'],
      _count: { _all: true },
    });
    const by = (s: string) =>
      grouped.find((g) => g.status === s)?._count._all ?? 0;
    return { new: by('NEW'), read: by('READ'), archived: by('ARCHIVED') };
  }

  /** Opening a new message marks it as read. */
  async findOne(id: number) {
    const message = assertFound(
      await this.prisma.contactMessage.findUnique({ where: { id } }),
      'Message',
    );
    if (message.status === 'NEW') {
      return this.prisma.contactMessage.update({
        where: { id },
        data: { status: 'READ', readAt: new Date() },
      });
    }
    return message;
  }

  async updateStatus(id: number, dto: UpdateMessageStatusDto) {
    assertFound(
      await this.prisma.contactMessage.findUnique({ where: { id } }),
      'Message',
    );
    return this.prisma.contactMessage.update({
      where: { id },
      data: {
        status: dto.status,
        readAt: dto.status === 'NEW' ? null : undefined,
      },
    });
  }

  async remove(id: number) {
    assertFound(
      await this.prisma.contactMessage.findUnique({ where: { id } }),
      'Message',
    );
    await this.prisma.contactMessage.delete({ where: { id } });
    return { deleted: true };
  }
}
