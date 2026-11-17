import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsStrongPassword,
  MaxLength,
} from 'class-validator';

export const PASSWORD_RULES = {
  minLength: 10,
  minLowercase: 1,
  minUppercase: 1,
  minNumbers: 1,
  minSymbols: 0,
};
export const PASSWORD_MESSAGE =
  'Password must be at least 10 characters and include upper-case, lower-case letters and a number';

const normaliseEmail = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;

export class LoginDto {
  @ApiProperty({ example: 'admin@example.com' })
  @Transform(normaliseEmail)
  @IsEmail()
  @MaxLength(191)
  email!: string;

  @ApiProperty({ example: 'your-password' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  password!: string;
}

export class ChangePasswordDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  currentPassword!: string;

  @ApiProperty({ description: PASSWORD_MESSAGE })
  @IsString()
  @MaxLength(128)
  @IsStrongPassword(PASSWORD_RULES, { message: PASSWORD_MESSAGE })
  newPassword!: string;
}

export class UpdateProfileDto {
  @ApiPropertyOptional({ example: 'Bob Admin' })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name?: string;
}

export class AuthUserResponse {
  @ApiProperty() id!: number;
  @ApiProperty() name!: string;
  @ApiProperty() email!: string;
  @ApiProperty() roleId!: number;
  @ApiProperty() roleName!: string;
  @ApiProperty() isSuperAdmin!: boolean;
  @ApiProperty({
    type: [String],
    example: ['services:view', 'services:create'],
  })
  permissions!: string[];
}

export class TokenResponse {
  @ApiProperty() accessToken!: string;
  @ApiProperty({
    example: 900,
    description: 'Access token lifetime in seconds',
  })
  expiresIn!: number;
  @ApiProperty({ type: AuthUserResponse }) user!: AuthUserResponse;
}
