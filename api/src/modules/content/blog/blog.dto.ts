import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsDateString, IsIn, IsOptional } from 'class-validator';
import {
  Localized,
  MediaRef,
  Slug,
  StringList,
} from '../../../common/dto/content-decorators';
import { PaginationQueryDto } from '../../../common/dto/pagination';
import {
  LocalizedLongTextDto,
  LocalizedTextDto,
  OptionalLocalizedTextDto,
} from '../../../common/i18n/localized.dto';

const STATUSES = ['DRAFT', 'PUBLISHED'] as const;

export class CreateBlogPostDto {
  @Slug() slug?: string;
  @Localized(LocalizedTextDto, { required: true }) title!: LocalizedTextDto;
  @Localized(LocalizedLongTextDto, {
    required: true,
    description: 'Card / meta summary',
  })
  excerpt!: LocalizedLongTextDto;
  @Localized(LocalizedLongTextDto, {
    required: true,
    description: 'Markdown article body',
  })
  content!: LocalizedLongTextDto;
  @MediaRef('Cover image (1200×630 recommended)') coverId?: number | null;
  @StringList(12, 40) tags?: string[];

  @ApiPropertyOptional({ enum: STATUSES, default: 'DRAFT' })
  @IsOptional()
  @IsIn(STATUSES)
  status?: (typeof STATUSES)[number];

  @ApiPropertyOptional({
    description: 'Defaults to now when first published',
    example: '2026-11-17T09:00:00.000Z',
  })
  @IsOptional()
  @IsDateString()
  publishedAt?: string;

  @Localized(OptionalLocalizedTextDto) seoTitle?: OptionalLocalizedTextDto;
  @Localized(OptionalLocalizedTextDto)
  seoDescription?: OptionalLocalizedTextDto;
}

export class UpdateBlogPostDto extends PartialType(CreateBlogPostDto) {}

export class BlogListQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: STATUSES })
  @IsOptional()
  @IsIn(STATUSES)
  status?: (typeof STATUSES)[number];
}
