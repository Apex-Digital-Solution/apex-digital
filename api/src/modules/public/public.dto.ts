import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class PublicLocaleQueryDto {
  @ApiPropertyOptional({
    enum: ['en', 'my'],
    default: 'en',
    description: 'Language of localised fields',
  })
  @IsOptional()
  @IsIn(['en', 'my'])
  locale?: 'en' | 'my';
}

export class PublicProjectsQueryDto extends PublicLocaleQueryDto {
  @ApiPropertyOptional({
    description: 'Filter by service slug',
    example: 'web-development',
  })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  @Matches(/^[a-z0-9-]+$/)
  service?: string;
}

export class PublicBlogQueryDto extends PublicLocaleQueryDto {
  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(1000)
  page: number = 1;

  @ApiPropertyOptional({ default: 9, maximum: 24 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(24)
  pageSize: number = 9;

  @ApiPropertyOptional({ example: 'seo' })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  tag?: string;
}
