import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  StreamableFile,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { map, Observable } from 'rxjs';
import { Paginated } from '../dto/pagination';

/**
 * Wraps every successful response in a stable envelope:
 *   - lists   → `{ data: [...], meta: { page, pageSize, total, totalPages } }`
 *   - others  → `{ data: ... }`
 * and adds an absolute `url` to every media record (`filename` + `mimeType`).
 */
@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  private readonly mediaBase: string;

  constructor(config: ConfigService) {
    this.mediaBase = `${config.getOrThrow<string>('API_PUBLIC_URL').replace(/\/$/, '')}/uploads/`;
  }

  intercept(_ctx: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(
      map((result) => {
        if (result instanceof StreamableFile) return result;
        if (result === undefined || result === null) return { data: null };
        if (result instanceof Paginated) {
          return { data: this.decorate(result.data), meta: result.meta };
        }
        return { data: this.decorate(result) };
      }),
    );
  }

  private decorate(value: unknown): unknown {
    if (Array.isArray(value)) return value.map((v) => this.decorate(v));
    if (value === null || typeof value !== 'object' || value instanceof Date)
      return value;
    if (typeof (value as { toJSON?: unknown }).toJSON === 'function')
      return value;

    const out: Record<string, unknown> = {};
    for (const [key, v] of Object.entries(value as Record<string, unknown>)) {
      if (key === 'passwordHash' || key === 'tokenHash') continue; // defence in depth
      out[key] = this.decorate(v);
    }
    if (typeof out.filename === 'string' && typeof out.mimeType === 'string') {
      out.url = this.mediaBase + out.filename;
    }
    return out;
  }
}
