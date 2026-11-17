import { PartialType } from '@nestjs/swagger';
import {
  Localized,
  OptionalBool,
} from '../../../common/dto/content-decorators';
import {
  LocalizedLongTextDto,
  LocalizedTextDto,
} from '../../../common/i18n/localized.dto';

export class CreateFaqDto {
  @Localized(LocalizedTextDto, { required: true }) question!: LocalizedTextDto;
  @Localized(LocalizedLongTextDto, { required: true })
  answer!: LocalizedLongTextDto;
  @OptionalBool(true) isPublished?: boolean;
}

export class UpdateFaqDto extends PartialType(CreateFaqDto) {}
