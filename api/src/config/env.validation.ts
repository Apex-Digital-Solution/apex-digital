import { plainToInstance, Transform } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  Min,
  MinLength,
  validateSync,
} from 'class-validator';

const toBool = ({ value }: { value: unknown }) =>
  value === true || value === 'true' || value === '1';
const toInt = ({ value }: { value: unknown }) =>
  value === undefined || value === '' ? undefined : Number(value);

/** Typed, validated environment. Validation fails fast at boot. */
export class EnvironmentVariables {
  @IsIn(['development', 'production', 'test'])
  NODE_ENV: 'development' | 'production' | 'test' = 'development';

  @Transform(toInt)
  @IsInt()
  @Min(1)
  @Max(65535)
  PORT = 4000;

  @IsString()
  API_PREFIX = 'api/v1';

  @IsUrl({ require_tld: false })
  API_PUBLIC_URL = 'http://localhost:4000';

  @IsString()
  DATABASE_URL!: string;

  @IsString()
  @MinLength(32)
  JWT_ACCESS_SECRET!: string;

  @IsString()
  JWT_ACCESS_TTL = '15m';

  @Transform(toInt)
  @IsInt()
  @Min(1)
  @Max(90)
  REFRESH_TOKEN_TTL_DAYS = 7;

  @Transform(toBool)
  @IsBoolean()
  COOKIE_SECURE = false;

  @IsIn(['strict', 'lax', 'none'])
  COOKIE_SAMESITE: 'strict' | 'lax' | 'none' = 'lax';

  @IsOptional()
  @IsString()
  COOKIE_DOMAIN?: string;

  @IsString()
  CORS_ORIGINS = 'http://localhost:5173,http://localhost:3000';

  /** `false`, `true`, a hop count ("1") or a list of proxy IPs, passed to express `trust proxy`. */
  @IsString()
  TRUST_PROXY = 'false';

  @Transform(toBool)
  @IsBoolean()
  SWAGGER_ENABLED = true;

  @IsString()
  UPLOAD_DIR = 'uploads';

  @Transform(toInt)
  @IsInt()
  @Min(1)
  @Max(50)
  UPLOAD_MAX_MB = 5;

  @IsOptional()
  @IsString()
  TURNSTILE_SECRET_KEY?: string;

  @Transform(toBool)
  @IsBoolean()
  TURNSTILE_ENABLED = true;

  @IsOptional() @IsString() SMTP_HOST?: string;
  @Transform(toInt) @IsOptional() @IsInt() SMTP_PORT?: number;
  @Transform(toBool) @IsBoolean() SMTP_SECURE = false;
  @IsOptional() @IsString() SMTP_USER?: string;
  @IsOptional() @IsString() SMTP_PASS?: string;
  @IsOptional() @IsString() MAIL_FROM?: string;
  @IsOptional() @IsString() MAIL_TO?: string;

  @IsOptional() @IsString() TELEGRAM_BOT_TOKEN?: string;
  @IsOptional() @IsString() TELEGRAM_CHAT_ID?: string;

  @IsOptional() @IsString() WEB_REVALIDATE_URL?: string;
  @IsOptional() @IsString() WEB_REVALIDATE_SECRET?: string;
}

export function validateEnv(config: Record<string, unknown>) {
  const env = plainToInstance(EnvironmentVariables, config, {
    exposeDefaultValues: true,
  });
  const errors = validateSync(env, { skipMissingProperties: false });
  if (errors.length) {
    const details = errors
      .map(
        (e) =>
          `${e.property}: ${Object.values(e.constraints ?? {}).join(', ')}`,
      )
      .join('\n  ');
    throw new Error(`Invalid environment configuration:\n  ${details}`);
  }
  if (env.NODE_ENV === 'production') {
    if (!env.COOKIE_SECURE)
      throw new Error('COOKIE_SECURE must be true in production');
    if (env.TURNSTILE_ENABLED && env.TURNSTILE_SECRET_KEY?.startsWith('1x0000'))
      throw new Error(
        'Replace the Turnstile test secret before running in production',
      );
  }
  return env;
}
