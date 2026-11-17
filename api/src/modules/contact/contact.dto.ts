import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

/** Trims and removes control characters (keeps line breaks in the message). */
const clean = ({ value }: { value: unknown }) =>
  typeof value === 'string'
    ? value
        // eslint-disable-next-line no-control-regex -- stripping control characters is intended
        .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
        .trim()
    : value;
const cleanOptional = (args: { value: unknown }) => {
  const v = clean(args);
  return v === '' ? undefined : v;
};

export class ContactSubmissionDto {
  @ApiProperty({ example: 'Ko Aung' })
  @Transform(clean)
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name!: string;

  @ApiProperty({ example: 'aung@example.com' })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail()
  @MaxLength(191)
  email!: string;

  @ApiPropertyOptional({ example: '+95 9 123 456 789' })
  @Transform(cleanOptional)
  @IsOptional()
  @Matches(/^\+?[\d\s()-]{6,20}$/, {
    message: 'Please enter a valid phone number',
  })
  phone?: string;

  @ApiPropertyOptional({ example: 'Golden Lotus Trading' })
  @Transform(cleanOptional)
  @IsOptional()
  @IsString()
  @MaxLength(160)
  company?: string;

  @ApiPropertyOptional({
    example: 'Web Development',
    description: 'Service the visitor is interested in',
  })
  @Transform(cleanOptional)
  @IsOptional()
  @IsString()
  @MaxLength(120)
  service?: string;

  @ApiPropertyOptional({ example: '$5k – $10k' })
  @Transform(cleanOptional)
  @IsOptional()
  @IsString()
  @MaxLength(60)
  budget?: string;

  @ApiProperty({
    example: 'We need a new company website with a booking system.',
  })
  @Transform(clean)
  @IsString()
  @MinLength(10, {
    message: 'Please tell us a little more (at least 10 characters)',
  })
  @MaxLength(5000)
  message!: string;

  @ApiPropertyOptional({ enum: ['en', 'my'], default: 'en' })
  @IsOptional()
  @IsIn(['en', 'my'])
  locale?: 'en' | 'my';

  @ApiProperty({
    description: 'Cloudflare Turnstile response token from the widget',
  })
  @IsString()
  @MaxLength(4096)
  turnstileToken!: string;

  @ApiPropertyOptional({
    description:
      'Honeypot — must stay empty. Bots that fill it are silently dropped.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  website?: string;
}
