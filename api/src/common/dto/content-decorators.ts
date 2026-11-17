import { applyDecorators, Type as ClassType } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsDefined,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { SLUG_PATTERN } from '../utils/slug';

const emptyToNull = ({ value }: { value: unknown }) =>
  typeof value === 'string'
    ? value.trim() === ''
      ? null
      : value.trim()
    : value;

/** A nested `{ en, my }` object. */
export function Localized(
  cls: ClassType,
  options: { required?: boolean; description?: string } = {},
) {
  return applyDecorators(
    options.required
      ? ApiProperty({ type: cls, description: options.description })
      : ApiPropertyOptional({ type: cls, description: options.description }),
    options.required ? IsDefined() : IsOptional(),
    ValidateNested(),
    Type(() => cls),
  );
}

/** An array of `{ en, my }` objects (feature bullets, deliverables...). */
export function LocalizedList(cls: ClassType, max = 20) {
  return applyDecorators(
    ApiPropertyOptional({ type: [cls] }),
    IsOptional(),
    IsArray(),
    ArrayMaxSize(max),
    ValidateNested({ each: true }),
    Type(() => cls),
  );
}

/** Reference to a Media row; `null` clears it. */
export function MediaRef(description = 'Media library id') {
  return applyDecorators(
    ApiPropertyOptional({ type: Number, nullable: true, description }),
    IsOptional(),
    IsInt(),
    Min(1),
  );
}

/** Optional foreign key; `null` clears it. */
export function OptionalRef(description: string) {
  return MediaRef(description);
}

/** Absolute http(s) URL; empty string or `null` clears it. */
export function OptionalUrl(example = 'https://example.com') {
  return applyDecorators(
    ApiPropertyOptional({ type: String, nullable: true, example }),
    Transform(emptyToNull),
    IsOptional(),
    IsUrl({ require_protocol: true, protocols: ['http', 'https'] }),
    MaxLength(255),
  );
}

/** Website link target: a path ("/contact"), anchor ("#start-project"), http(s), mailto: or tel:. */
export function LinkTarget() {
  return applyDecorators(
    ApiPropertyOptional({ type: String, nullable: true, example: '/contact' }),
    Transform(emptyToNull),
    IsOptional(),
    IsString(),
    MaxLength(255),
    Matches(
      /^(\/[^\s]*|#[\w-]+|https?:\/\/[^\s]+|mailto:[^\s]+|tel:[+\d\s-]+)$/,
      {
        message:
          'Link must be a site path (/about), an anchor (#start-project), an http(s) URL, mailto: or tel:',
      },
    ),
  );
}

export function Slug() {
  return applyDecorators(
    ApiPropertyOptional({
      example: 'web-development',
      description: 'Generated from the English title when omitted',
    }),
    Transform(({ value }) =>
      typeof value === 'string' ? value.trim().toLowerCase() : value,
    ),
    IsOptional(),
    IsString(),
    MaxLength(120),
    Matches(SLUG_PATTERN, {
      message:
        'Slug may only contain lower-case letters, numbers and single hyphens',
    }),
  );
}

export function OptionalBool(defaultValue?: boolean) {
  return applyDecorators(
    ApiPropertyOptional({ type: Boolean, default: defaultValue }),
    IsOptional(),
    IsBoolean(),
  );
}

/** Free list of short strings (tags, tech stack). */
export function StringList(max = 30, itemMax = 60) {
  return applyDecorators(
    ApiPropertyOptional({ type: [String] }),
    Transform(({ value }) =>
      Array.isArray(value)
        ? [
            ...new Set(
              value
                .map((v) => (typeof v === 'string' ? v.trim() : v))
                .filter(Boolean),
            ),
          ]
        : value,
    ),
    IsOptional(),
    IsArray(),
    ArrayMaxSize(max),
    IsString({ each: true }),
    MaxLength(itemMax, { each: true }),
  );
}

/** lucide-react icon name used by the website. */
export function IconName() {
  return applyDecorators(
    ApiPropertyOptional({ example: 'code-2', description: 'lucide icon name' }),
    Transform(emptyToNull),
    IsOptional(),
    IsString(),
    MaxLength(60),
    Matches(/^[a-z0-9-]+$/, {
      message: 'Icon must be a lucide icon name such as "code-2"',
    }),
  );
}

export function TrimmedString(
  max: number,
  options: { required?: boolean; example?: string } = {},
) {
  return applyDecorators(
    options.required
      ? ApiProperty({ example: options.example })
      : ApiPropertyOptional({ example: options.example, nullable: true }),
    Transform(
      options.required
        ? ({ value }) => (typeof value === 'string' ? value.trim() : value)
        : emptyToNull,
    ),
    options.required ? IsDefined() : IsOptional(),
    IsString(),
    MaxLength(max),
  );
}

export function PublishedFilter() {
  return applyDecorators(
    ApiPropertyOptional({
      type: Boolean,
      description: 'Filter by published state',
    }),
    IsOptional(),
    Transform(({ value }) =>
      value === 'true' || value === true
        ? true
        : value === 'false' || value === false
          ? false
          : value,
    ),
    IsBoolean(),
  );
}

export { Type };
