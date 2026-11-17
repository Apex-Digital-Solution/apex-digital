import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsInt, IsOptional, Max, Min } from 'class-validator';
import {
  Localized,
  MediaRef,
  OptionalBool,
  TrimmedString,
} from '../../../common/dto/content-decorators';
import {
  LocalizedLongTextDto,
  LocalizedTextDto,
} from '../../../common/i18n/localized.dto';

export class CreateTestimonialDto {
  @Localized(LocalizedLongTextDto, { required: true })
  quote!: LocalizedLongTextDto;
  @TrimmedString(120, { required: true, example: 'Daw Hnin Wai' })
  authorName!: string;
  @Localized(LocalizedTextDto, {
    required: true,
    description: 'e.g. "Managing Director"',
  })
  authorRole!: LocalizedTextDto;
  @TrimmedString(160, { example: 'Golden Lotus Trading' }) company?:
    string | null;
  @MediaRef('Author photo or company logo') avatarId?: number | null;

  @ApiPropertyOptional({ minimum: 1, maximum: 5, default: 5 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  rating?: number;

  @OptionalBool(true) isPublished?: boolean;
}

export class UpdateTestimonialDto extends PartialType(CreateTestimonialDto) {}
