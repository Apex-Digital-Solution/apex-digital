import { NotFoundException } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

/** Shared `select` for media relations exposed to clients. */
export const MEDIA_SELECT = {
  id: true,
  filename: true,
  mimeType: true,
  width: true,
  height: true,
  alt: true,
} as const;

export function assertFound<T>(
  value: T | null | undefined,
  what = 'Record',
): T {
  if (value === null || value === undefined)
    throw new NotFoundException(`${what} not found`);
  return value;
}

type SortableModel =
  | 'service'
  | 'approachStep'
  | 'client'
  | 'project'
  | 'teamMember'
  | 'testimonial'
  | 'stat'
  | 'faq';

/** The subset of a Prisma delegate shared by every orderable model. */
interface SortableDelegate {
  update(args: {
    where: { id: number };
    data: { sortOrder: number };
  }): Prisma.PrismaPromise<unknown>;
  aggregate(args: {
    _max: { sortOrder: true };
  }): Promise<{ _max: { sortOrder: number | null } }>;
}

const sortable = (prisma: PrismaService, model: SortableModel) =>
  prisma[model] as unknown as SortableDelegate;

/** Persists a drag-and-drop order: `sortOrder` becomes the index in `ids`. */
export async function reorder(
  prisma: PrismaService,
  model: SortableModel,
  ids: number[],
) {
  const unique = [...new Set(ids)];
  await prisma.$transaction(
    unique.map((id, index) =>
      sortable(prisma, model).update({
        where: { id },
        data: { sortOrder: index },
      }),
    ),
  );
  return { updated: unique.length };
}

/** Next sortOrder for a newly created item (appended at the end). */
export async function nextSortOrder(
  prisma: PrismaService,
  model: SortableModel,
): Promise<number> {
  const agg = await sortable(prisma, model).aggregate({
    _max: { sortOrder: true },
  });
  return (agg._max.sortOrder ?? -1) + 1;
}

/**
 * Converts a validated DTO (class instances with nested `{ en, my }` objects) into a
 * plain object Prisma accepts for JSON columns. `undefined` keys are dropped
 * (= leave unchanged); `null` is kept (= clear the value).
 */
export function plain<T>(dto: object): T {
  return JSON.parse(JSON.stringify(dto)) as T;
}
