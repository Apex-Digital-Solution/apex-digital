import { PartialType } from '@nestjs/swagger';
import {
  IconName,
  Localized,
  LocalizedList,
  MediaRef,
  OptionalBool,
  Slug,
} from '../../../common/dto/content-decorators';
import {
  LocalizedLongTextDto,
  LocalizedTextDto,
  OptionalLocalizedTextDto,
} from '../../../common/i18n/localized.dto';

export class CreateServiceDto {
  @Slug() slug?: string;
  @Localized(LocalizedTextDto, { required: true }) title!: LocalizedTextDto;
  @Localized(LocalizedLongTextDto, {
    required: true,
    description: 'One or two sentences for cards',
  })
  summary!: LocalizedLongTextDto;
  @Localized(LocalizedLongTextDto, {
    required: true,
    description: 'Markdown body of the service page',
  })
  description!: LocalizedLongTextDto;
  @IconName() icon?: string | null;
  @MediaRef() imageId?: number | null;
  @LocalizedList(LocalizedTextDto) features?: LocalizedTextDto[];
  @Localized(OptionalLocalizedTextDto) seoTitle?: OptionalLocalizedTextDto;
  @Localized(OptionalLocalizedTextDto)
  seoDescription?: OptionalLocalizedTextDto;
  @OptionalBool(true) isFeatured?: boolean;
  @OptionalBool(true) isPublished?: boolean;
}

export class UpdateServiceDto extends PartialType(CreateServiceDto) {}
