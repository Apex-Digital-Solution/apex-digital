import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

/** Server-side verification of Cloudflare Turnstile tokens ("I'm not a robot"). */
@Injectable()
export class TurnstileService {
  private readonly logger = new Logger(TurnstileService.name);
  private readonly secret?: string;
  private readonly enabled: boolean;

  constructor(config: ConfigService) {
    this.secret = config.get<string>('TURNSTILE_SECRET_KEY') || undefined;
    this.enabled = config.get<boolean>('TURNSTILE_ENABLED') ?? true;
  }

  async verify(token: string, ip?: string): Promise<boolean> {
    if (!this.enabled) return true;
    if (!this.secret) {
      this.logger.error(
        'TURNSTILE_SECRET_KEY is not set; rejecting submission',
      );
      return false;
    }
    if (!token) return false;

    const body = new URLSearchParams({ secret: this.secret, response: token });
    if (ip) body.set('remoteip', ip);
    try {
      const res = await fetch(VERIFY_URL, {
        method: 'POST',
        body,
        signal: AbortSignal.timeout(8000),
      });
      const result = (await res.json()) as {
        success: boolean;
        'error-codes'?: string[];
      };
      if (!result.success)
        this.logger.warn(
          `Turnstile rejected token: ${result['error-codes']?.join(', ')}`,
        );
      return result.success === true;
    } catch (err) {
      this.logger.error(
        `Turnstile verification failed: ${(err as Error).message}`,
      );
      return false;
    }
  }
}
