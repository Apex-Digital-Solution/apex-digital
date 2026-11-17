import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsEmail,
  IsLatitude,
  IsLongitude,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  MaxLength,
} from 'class-validator';
import { Localized, OptionalUrl } from '../../../common/dto/content-decorators';
import { OptionalLocalizedTextDto } from '../../../common/i18n/localized.dto';

const PHONE = /^\+?[\d\s()-]{6,20}$/;

export class UpdateContactInfoDto {
  @ApiPropertyOptional({ type: [String], example: ['+95 9 123 456 789'] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(5)
  @Matches(PHONE, {
    each: true,
    message: 'Each phone must be digits, spaces, +, - or ()',
  })
  phones?: string[];

  @ApiPropertyOptional({ example: 'hello@apex-digital.com' })
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail()
  @MaxLength(191)
  email?: string;

  @Localized(OptionalLocalizedTextDto) address?: OptionalLocalizedTextDto;
  @Localized(OptionalLocalizedTextDto) businessHours?: OptionalLocalizedTextDto;

  @OptionalUrl('https://t.me/apexdigital') telegramUrl?: string | null;

  @ApiPropertyOptional({ example: '+959123456789', nullable: true })
  @Transform(({ value }) => (value === '' ? null : value))
  @IsOptional()
  @Matches(PHONE, { message: 'Viber number must be a phone number' })
  viberNumber?: string | null;

  @OptionalUrl('https://m.me/61583187725001') messengerUrl?: string | null;
  @OptionalUrl('https://www.facebook.com/profile.php?id=61583187725001')
  facebookUrl?: string | null;
  @OptionalUrl('https://www.linkedin.com/company/apex-digital') linkedinUrl?:
    string | null;
  @OptionalUrl() instagramUrl?: string | null;
  @OptionalUrl() youtubeUrl?: string | null;
  @OptionalUrl() tiktokUrl?: string | null;

  @ApiPropertyOptional({
    description:
      'Google Maps embed URL (https://www.google.com/maps/embed?...)',
    nullable: true,
  })
  @Transform(({ value }) => (value === '' ? null : value))
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  @IsUrl({
    require_protocol: true,
    protocols: ['https'],
    host_whitelist: ['www.google.com', 'maps.google.com', 'google.com'],
  })
  mapEmbedUrl?: string | null;

  @ApiPropertyOptional({ nullable: true, example: 16.8409 })
  @IsOptional()
  @Type(() => String)
  @IsLatitude()
  latitude?: string | null;

  @ApiPropertyOptional({ nullable: true, example: 96.1735 })
  @IsOptional()
  @Type(() => String)
  @IsLongitude()
  longitude?: string | null;
}
