import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import {
  PERMISSION_ACTIONS,
  PERMISSION_MODULES,
} from '../../../common/permissions/permissions';

export class PermissionGrantDto {
  @ApiProperty({ enum: Object.keys(PERMISSION_MODULES), example: 'services' })
  @IsIn(Object.keys(PERMISSION_MODULES))
  module!: string;

  @ApiProperty({ enum: PERMISSION_ACTIONS, example: 'update' })
  @IsIn(PERMISSION_ACTIONS)
  action!: string;
}

export class CreateRoleDto {
  @ApiProperty({ example: 'Content Creator' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  name!: string;

  @ApiPropertyOptional({ example: 'Creates and edits website content' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  description?: string;

  @ApiProperty({ type: [PermissionGrantDto] })
  @IsArray()
  @ArrayMaxSize(200)
  @ValidateNested({ each: true })
  @Type(() => PermissionGrantDto)
  permissions!: PermissionGrantDto[];
}

export class UpdateRoleDto extends PartialType(CreateRoleDto) {}
