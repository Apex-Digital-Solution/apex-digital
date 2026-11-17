import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';
import { ContentListQueryDto } from '../../../common/dto/content-query.dto';
import {
  Localized,
  LocalizedList,
  MediaRef,
  OptionalBool,
  OptionalRef,
  OptionalUrl,
  Slug,
  StringList,
} from '../../../common/dto/content-decorators';
import {
  LocalizedLongTextDto,
  LocalizedTextDto,
} from '../../../common/i18n/localized.dto';

export class CreateProjectDto {
  @Slug() slug?: string;
  @Localized(LocalizedTextDto, { required: true }) title!: LocalizedTextDto;
  @Localized(LocalizedLongTextDto, { required: true })
  summary!: LocalizedLongTextDto;
  @LocalizedList(LocalizedTextDto, 10) highlights?: LocalizedTextDto[];
  @StringList(30, 40) techStack?: string[];
  @MediaRef('Cover image (16:10 recommended)') coverId?: number | null;
  @OptionalRef('Service (used as the project category)') serviceId?:
    number | null;
  @OptionalRef('Client') clientId?: number | null;
  @OptionalUrl() liveUrl?: string | null;

  @ApiPropertyOptional({ example: 2026, nullable: true })
  @IsOptional()
  @IsInt()
  @Min(1990)
  @Max(2100)
  year?: number | null;

  @OptionalBool(false) isFeatured?: boolean;
  @OptionalBool(true) isPublished?: boolean;
}

export class UpdateProjectDto extends PartialType(CreateProjectDto) {}

export class ProjectListQueryDto extends ContentListQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  serviceId?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  clientId?: number;
}
