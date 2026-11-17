import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import { createHash, timingSafeEqual } from 'node:crypto';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { PermissionsGuard } from './common/guards/permissions.guard';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { validateEnv } from './config/env.validation';
import { AuthModule } from './modules/auth/auth.module';
import { ContentModule } from './modules/content/content.module';
import { ContactModule } from './modules/contact/contact.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { HealthModule } from './modules/health/health.module';
import { MediaModule } from './modules/media/media.module';
import { MessagesModule } from './modules/messages/messages.module';
import { PublicModule } from './modules/public/public.module';
import { RevalidationInterceptor } from './modules/revalidation/revalidation.interceptor';
import { RevalidationModule } from './modules/revalidation/revalidation.module';
import { RolesModule } from './modules/roles/roles.module';
import { UsersModule } from './modules/users/users.module';
import { PrismaModule } from './prisma/prisma.module';

const digest = (s: string) => createHash('sha256').update(s).digest();
const safeEqual = (a: string, b: string) =>
  timingSafeEqual(digest(a), digest(b));

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      validate: validateEnv,
    }),
    // Default: 120 requests / minute / IP. Sensitive routes tighten this with @Throttle.
    // The website's own server (SSR/ISR builds) identifies itself with a shared key and
    // is exempt, so a full static build never trips the limit.
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const serverKey = config.get<string>('WEB_REVALIDATE_SECRET');
        return {
          throttlers: [{ name: 'default', ttl: 60_000, limit: 120 }],
          skipIf: (ctx) => {
            if (!serverKey) return false;
            const header = ctx.switchToHttp().getRequest<Request>().headers[
              'x-apex-server-key'
            ];
            return typeof header === 'string' && safeEqual(header, serverKey);
          },
        };
      },
    }),
    PrismaModule,
    RevalidationModule,
    AuthModule,
    UsersModule,
    RolesModule,
    MediaModule,
    ContentModule,
    MessagesModule,
    ContactModule,
    PublicModule,
    DashboardModule,
    HealthModule,
  ],
  providers: [
    // Guards run in this order: rate limit → authenticate → authorise.
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: PermissionsGuard },
    { provide: APP_INTERCEPTOR, useClass: ResponseInterceptor },
    { provide: APP_INTERCEPTOR, useClass: RevalidationInterceptor },
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
  ],
})
export class AppModule {}
