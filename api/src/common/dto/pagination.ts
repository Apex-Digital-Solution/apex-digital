import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayNotEmpty,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export const DEFAULT_PAGE_SIZE = 10;

/** Standard list query: 1-based page, page size 10, optional server-side search. */
export class PaginationQueryDto {
  @ApiPropertyOptional({ default: 1, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @ApiPropertyOptional({ default: DEFAULT_PAGE_SIZE, minimum: 1, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize: number = DEFAULT_PAGE_SIZE;

  @ApiPropertyOptional({ description: 'Free-text search' })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(100)
  search?: string;
}

/** List query for orderable collections. `newest` = createdAt desc, id desc. */
export class OrderedListQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: ['newest', 'order'], default: 'newest' })
  @IsOptional()
  @IsIn(['newest', 'order'])
  sort: 'newest' | 'order' = 'newest';
}

export interface PageMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

/** Returned by list endpoints; serialised as `{ data, meta }`. */
export class Paginated<T> {
  constructor(
    public readonly data: T[],
    public readonly meta: PageMeta,
  ) {}

  static of<T>(
    data: T[],
    total: number,
    query: { page: number; pageSize: number },
  ) {
    return new Paginated(data, {
      page: query.page,
      pageSize: query.pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.pageSize)),
    });
  }
}

export const skipTake = (q: { page: number; pageSize: number }) => ({
  skip: (q.page - 1) * q.pageSize,
  take: q.pageSize,
});

export const NEWEST_FIRST = [
  { createdAt: 'desc' as const },
  { id: 'desc' as const },
];
export const BY_SORT_ORDER = [
  { sortOrder: 'asc' as const },
  { id: 'asc' as const },
];

export const listOrder = (sort: 'newest' | 'order' | undefined) =>
  sort === 'order' ? BY_SORT_ORDER : NEWEST_FIRST;

/** Search across `{ en, my }` JSON columns (MySQL JSON path filters). */
export function localizedSearch(fields: string[], search?: string) {
  if (!search) return {};
  return {
    OR: fields.flatMap((field) => [
      { [field]: { path: '$.en', string_contains: search } },
      { [field]: { path: '$.my', string_contains: search } },
    ]),
  };
}

export class ReorderDto {
  @ApiProperty({
    type: [Number],
    description: 'Record ids in their new display order',
    example: [3, 1, 2],
  })
  @ArrayNotEmpty()
  @ArrayMaxSize(500)
  @IsInt({ each: true })
  @Min(1, { each: true })
  ids!: number[];
}
