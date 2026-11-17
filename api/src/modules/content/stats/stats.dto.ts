import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsInt, Max, Min } from 'class-validator';
import {
  Localized,
  OptionalBool,
  TrimmedString,
} from '../../../common/dto/content-decorators';
import { LocalizedTextDto } from '../../../common/i18n/localized.dto';

export class CreateStatDto {
  @ApiProperty({ example: 120, description: 'Number the counter animates to' })
  @IsInt()
  @Min(0)
  @Max(1_000_000_000)
  value!: number;

  @TrimmedString(8, { example: '' }) prefix?: string | null;
  @TrimmedString(8, { example: '+' }) suffix?: string | null;
  @Localized(LocalizedTextDto, { required: true }) label!: LocalizedTextDto;
  @OptionalBool(true) isPublished?: boolean;
}

export class UpdateStatDto extends PartialType(CreateStatDto) {}
