import { PartialType } from '@nestjs/swagger';
import {
  Localized,
  MediaRef,
  OptionalBool,
  OptionalUrl,
  TrimmedString,
} from '../../../common/dto/content-decorators';
import { OptionalLocalizedTextDto } from '../../../common/i18n/localized.dto';

export class CreateClientDto {
  @TrimmedString(160, { required: true, example: 'Golden Lotus Trading' })
  name!: string;
  @MediaRef('Client logo (SVG or transparent PNG recommended)') logoId?:
    number | null;
  @OptionalUrl() websiteUrl?: string | null;
  @Localized(OptionalLocalizedTextDto) industry?: OptionalLocalizedTextDto;
  @OptionalBool(true) isPublished?: boolean;
}

export class UpdateClientDto extends PartialType(CreateClientDto) {}
