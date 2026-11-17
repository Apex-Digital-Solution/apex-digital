import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../generated/prisma/client';

/**
 * Prisma 7 client backed by the MariaDB/MySQL driver adapter.
 * Injected everywhere as the single database gateway.
 */
@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);

  constructor(config: ConfigService) {
    const url = new URL(config.getOrThrow<string>('DATABASE_URL'));
    const adapter = new PrismaMariaDb({
      host: url.hostname,
      port: Number(url.port || 3306),
      user: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      database: url.pathname.replace(/^\//, ''),
      connectionLimit: 10,
      // MySQL 8 default auth plugin over a non-TLS local connection
      allowPublicKeyRetrieval: true,
    });
    // Query errors surface as exceptions; AllExceptionsFilter maps expected ones
    // (unique / FK / not found) to 4xx and logs genuine failures, so Prisma's own
    // error log would only duplicate them.
    super({ adapter, log: ['warn'] });
  }

  async onModuleInit() {
    await this.$connect();
    this.logger.log('Connected to MySQL');
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
