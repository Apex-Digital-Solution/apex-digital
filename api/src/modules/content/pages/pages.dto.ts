import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsInt,
  IsOptional,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import {
  IconName,
  LinkTarget,
  Localized,
  MediaRef,
  OptionalBool,
  TrimmedString,
} from '../../../common/dto/content-decorators';
import {
  LocalizedTextDto,
  OptionalLocalizedLongTextDto,
  OptionalLocalizedTextDto,
} from '../../../common/i18n/localized.dto';

export class UpdatePageDto {
  @Localized(LocalizedTextDto, { description: 'Navigation label' })
  navLabel?: LocalizedTextDto;
  @Localized(LocalizedTextDto, { description: '<title> (~60 characters)' })
  seoTitle?: LocalizedTextDto;
  @Localized(LocalizedTextDto, {
    description: 'Meta description (~155 characters)',
  })
  seoDescription?: LocalizedTextDto;
  @MediaRef('Social share image for this page') ogImageId?: number | null;
  @OptionalBool() showInNav?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1000)
  sortOrder?: number;
}

/** One entry of a section's free list (values, highlights, hero badges...). */
export class SectionItemDto {
  @Localized(OptionalLocalizedTextDto) title?: OptionalLocalizedTextDto;
  @Localized(OptionalLocalizedLongTextDto)
  description?: OptionalLocalizedLongTextDto;
  @IconName() icon?: string | null;
  @TrimmedString(40, { example: '120+' }) value?: string | null;
  @LinkTarget() url?: string | null;
}

export class UpdateSectionDto {
  @Localized(OptionalLocalizedTextDto) eyebrow?: OptionalLocalizedTextDto;
  @Localized(OptionalLocalizedTextDto) title?: OptionalLocalizedTextDto;
  @Localized(OptionalLocalizedLongTextDto)
  subtitle?: OptionalLocalizedLongTextDto;
  @Localized(OptionalLocalizedLongTextDto, { description: 'Markdown' })
  body?: OptionalLocalizedLongTextDto;
  @Localized(OptionalLocalizedTextDto) ctaLabel?: OptionalLocalizedTextDto;
  @LinkTarget() ctaUrl?: string | null;
  @Localized(OptionalLocalizedTextDto)
  secondaryCtaLabel?: OptionalLocalizedTextDto;
  @LinkTarget() secondaryCtaUrl?: string | null;

  @ApiPropertyOptional({ type: [SectionItemDto] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => SectionItemDto)
  items?: SectionItemDto[];

  @MediaRef() imageId?: number | null;
  @OptionalBool() isVisible?: boolean;
}
