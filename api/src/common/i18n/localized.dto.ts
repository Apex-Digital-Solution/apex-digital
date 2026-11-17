import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;
const emptyIfMissing = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : (value ?? '');

const SHORT = 1000;
const LONG = 100_000;

/** Required localised short text — English must be filled in, Burmese may be empty. */
export class LocalizedTextDto {
  @ApiProperty({ example: 'Web Development' })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(SHORT)
  en!: string;

  @ApiPropertyOptional({ example: 'ဝဘ်ဆိုက် ဖန်တီးခြင်း', default: '' })
  @Transform(emptyIfMissing)
  @IsString()
  @MaxLength(SHORT)
  my: string = '';
}

/** Optional localised short text — both languages may be empty. */
export class OptionalLocalizedTextDto {
  @ApiPropertyOptional({ default: '' })
  @Transform(emptyIfMissing)
  @IsString()
  @MaxLength(SHORT)
  en: string = '';

  @ApiPropertyOptional({ default: '' })
  @Transform(emptyIfMissing)
  @IsString()
  @MaxLength(SHORT)
  my: string = '';
}

/** Required localised long text (markdown allowed). */
export class LocalizedLongTextDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(LONG)
  en!: string;

  @ApiPropertyOptional({ default: '' })
  @Transform(emptyIfMissing)
  @IsString()
  @MaxLength(LONG)
  my: string = '';
}

/** Optional localised long text (markdown allowed). */
export class OptionalLocalizedLongTextDto {
  @ApiPropertyOptional({ default: '' })
  @Transform(emptyIfMissing)
  @IsString()
  @MaxLength(LONG)
  en: string = '';

  @ApiPropertyOptional({ default: '' })
  @Transform(emptyIfMissing)
  @IsString()
  @MaxLength(LONG)
  my: string = '';
}

export class LocaleQueryDto {
  @ApiPropertyOptional({ enum: ['en', 'my'], default: 'en' })
  @IsOptional()
  @IsString()
  locale?: string;
}
