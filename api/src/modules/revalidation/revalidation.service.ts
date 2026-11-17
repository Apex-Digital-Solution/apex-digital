import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/**
 * Tells the Next.js website to drop cached pages after content changes
 * (on-demand ISR). Calls are debounced so a burst of edits sends one request.
 */
@Injectable()
export class RevalidationService {
  private readonly logger = new Logger(RevalidationService.name);
  private readonly url?: string;
  private readonly secret?: string;
  private pending = new Set<string>();
  private timer?: NodeJS.Timeout;

  constructor(config: ConfigService) {
    this.url = config.get<string>('WEB_REVALIDATE_URL') || undefined;
    this.secret = config.get<string>('WEB_REVALIDATE_SECRET') || undefined;
  }

  trigger(...tags: string[]) {
    if (!this.url || !this.secret) return;
    tags.forEach((t) => this.pending.add(t));
    clearTimeout(this.timer);
    this.timer = setTimeout(() => void this.flush(), 400);
  }

  private async flush() {
    const tags = [...this.pending];
    this.pending.clear();
    try {
      const res = await fetch(this.url!, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-revalidate-secret': this.secret!,
        },
        body: JSON.stringify({ tags }),
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok)
        this.logger.warn(`Website revalidation returned ${res.status}`);
    } catch (err) {
      // The website may simply not be running in development.
      this.logger.debug(
        `Website revalidation skipped: ${(err as Error).message}`,
      );
    }
  }
}
