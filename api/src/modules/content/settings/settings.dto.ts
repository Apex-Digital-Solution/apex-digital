import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import {
  Localized,
  MediaRef,
  TrimmedString,
} from '../../../common/dto/content-decorators';
import {
  LocalizedTextDto,
  OptionalLocalizedLongTextDto,
  OptionalLocalizedTextDto,
} from '../../../common/i18n/localized.dto';

export class UpdateSiteSettingsDto {
  @Localized(LocalizedTextDto, {
    description:
      'Brand name shown in the header and titles, e.g. "Apex Digital"',
  })
  siteName?: LocalizedTextDto;

  @TrimmedString(160, { example: 'Apex Digital Solution' })
  legalName?: string;

  @Localized(LocalizedTextDto, {
    description: 'Short brand line, e.g. the hero headline',
  })
  tagline?: LocalizedTextDto;

  @MediaRef('Header logo') logoId?: number | null;
  @MediaRef('Logo used on dark backgrounds (footer)') footerLogoId?:
    number | null;
  @MediaRef('Square icon used as favicon / app icon') faviconId?: number | null;
  @MediaRef('Default social share image (1200×630)') ogImageId?: number | null;

  @ApiPropertyOptional({ example: '#0066CC' })
  @IsOptional()
  @Matches(/^#[0-9a-fA-F]{6}$/, {
    message: 'primaryColor must be a hex colour like #0066CC',
  })
  primaryColor?: string;

  @Localized(LocalizedTextDto, {
    description: 'Fallback <title> for pages without their own',
  })
  defaultSeoTitle?: LocalizedTextDto;

  @Localized(LocalizedTextDto, {
    description: 'Fallback meta description (~155 characters)',
  })
  defaultSeoDescription?: LocalizedTextDto;

  @Localized(OptionalLocalizedTextDto) seoKeywords?: OptionalLocalizedTextDto;
  @Localized(OptionalLocalizedLongTextDto)
  footerText?: OptionalLocalizedLongTextDto;
  @Localized(OptionalLocalizedTextDto) copyrightText?: OptionalLocalizedTextDto;

  @ApiPropertyOptional({
    description: 'Google Search Console verification token',
    nullable: true,
  })
  @Transform(({ value }) => (value === '' ? null : value))
  @IsOptional()
  @IsString()
  @MaxLength(120)
  @Matches(/^[\w-]+$/, {
    message: 'Verification token may only contain letters, numbers, _ and -',
  })
  googleSiteVerification?: string | null;
}
