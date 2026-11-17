import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsIn, IsOptional, ValidateNested } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination';
import { OptionalLocalizedTextDto } from '../../../common/i18n/localized.dto';

export class MediaListQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    enum: ['image', 'svg'],
    description: 'Filter by kind',
  })
  @IsOptional()
  @IsIn(['image', 'svg'])
  kind?: 'image' | 'svg';
}

export class UpdateMediaDto {
  @ApiPropertyOptional({
    type: OptionalLocalizedTextDto,
    description: 'Alt text for accessibility and SEO',
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => OptionalLocalizedTextDto)
  alt?: OptionalLocalizedTextDto;
}

export class UploadMediaDto {
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'JPEG, PNG, WebP, AVIF, GIF or SVG',
  })
  file!: unknown;

  @ApiPropertyOptional({ description: 'English alt text' })
  altEn?: string;

  @ApiPropertyOptional({ description: 'Burmese alt text' })
  altMy?: string;
}
