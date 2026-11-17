import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsOptional, MaxLength } from 'class-validator';
import {
  Localized,
  MediaRef,
  OptionalBool,
  OptionalUrl,
} from '../../../common/dto/content-decorators';
import {
  LocalizedTextDto,
  OptionalLocalizedLongTextDto,
} from '../../../common/i18n/localized.dto';

export class CreateTeamMemberDto {
  @Localized(LocalizedTextDto, { required: true }) name!: LocalizedTextDto;
  @Localized(LocalizedTextDto, { required: true, description: 'Job title' })
  position!: LocalizedTextDto;
  @Localized(OptionalLocalizedLongTextDto) bio?: OptionalLocalizedLongTextDto;
  @MediaRef('Portrait (square, at least 600px)') photoId?: number | null;
  @OptionalUrl('https://www.linkedin.com/in/someone') linkedinUrl?:
    string | null;

  @ApiPropertyOptional({ nullable: true })
  @Transform(({ value }) => (value === '' ? null : value))
  @IsOptional()
  @IsEmail()
  @MaxLength(191)
  email?: string | null;

  @OptionalBool(true) isPublished?: boolean;
}

export class UpdateTeamMemberDto extends PartialType(CreateTeamMemberDto) {}
