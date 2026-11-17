import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { Observable, tap } from 'rxjs';
import {
  PERMISSION_KEY,
  RequiredPermission,
} from '../../common/decorators/auth.decorators';
import { CONTENT_MODULES } from '../../common/permissions/permissions';
import { RevalidationService } from './revalidation.service';

/**
 * After any successful write to a content module, revalidate that module's
 * cache tag on the website. The module comes from the route's `@RequirePermission`.
 */
@Injectable()
export class RevalidationInterceptor implements NestInterceptor {
  constructor(
    private readonly reflector: Reflector,
    private readonly revalidation: RevalidationService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const method = context.switchToHttp().getRequest<Request>().method;
    const required = this.reflector.getAllAndOverride<
      RequiredPermission | undefined
    >(PERMISSION_KEY, [context.getHandler(), context.getClass()]);
    const isWrite =
      method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS';
    if (
      !isWrite ||
      !required ||
      !(CONTENT_MODULES as string[]).includes(required.module)
    ) {
      return next.handle();
    }
    return next
      .handle()
      .pipe(tap(() => this.revalidation.trigger(required.module)));
  }
}
