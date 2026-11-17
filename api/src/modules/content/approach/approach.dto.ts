import { PartialType } from '@nestjs/swagger';
import {
  IconName,
  Localized,
  LocalizedList,
  OptionalBool,
} from '../../../common/dto/content-decorators';
import {
  LocalizedLongTextDto,
  LocalizedTextDto,
} from '../../../common/i18n/localized.dto';

export class CreateApproachStepDto {
  @Localized(LocalizedTextDto, { required: true }) title!: LocalizedTextDto;
  @Localized(LocalizedLongTextDto, { required: true })
  description!: LocalizedLongTextDto;
  @LocalizedList(LocalizedTextDto, 12) deliverables?: LocalizedTextDto[];
  @IconName() icon?: string | null;
  @OptionalBool(true) isPublished?: boolean;
}

export class UpdateApproachStepDto extends PartialType(CreateApproachStepDto) {}
