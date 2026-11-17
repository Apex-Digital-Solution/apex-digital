import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { Prisma } from '../../generated/prisma/client';

interface ErrorBody {
  statusCode: number;
  error: string;
  message: string | string[];
  path: string;
  timestamp: string;
}

/**
 * Normalises every error into one JSON shape and never leaks internals
 * (stack traces, SQL) to the client. Known Prisma errors map to 404 / 409.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('ExceptionFilter');

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request>();

    let status: number = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Internal server error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const response = exception.getResponse();
      message =
        typeof response === 'string'
          ? response
          : ((response as { message?: string | string[] }).message ??
            exception.message);
    } else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      ({ status, message } = this.fromPrisma(exception));
    } else if ((exception as { type?: string })?.type === 'entity.too.large') {
      status = HttpStatus.PAYLOAD_TOO_LARGE;
      message = 'Request body is too large';
    } else if (
      (exception as { type?: string })?.type === 'entity.parse.failed'
    ) {
      status = HttpStatus.BAD_REQUEST;
      message = 'Malformed JSON body';
    }

    if (status >= 500) {
      this.logger.error(
        `${req.method} ${req.originalUrl} → ${status}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    const body: ErrorBody = {
      statusCode: status,
      error: HttpStatus[status]?.replace(/_/g, ' ') ?? 'Error',
      message,
      path: req.originalUrl.split('?')[0],
      timestamp: new Date().toISOString(),
    };
    res.status(status).json(body);
  }

  private fromPrisma(e: Prisma.PrismaClientKnownRequestError) {
    switch (e.code) {
      case 'P2002': {
        const target = this.uniqueTarget(e);
        return {
          status: HttpStatus.CONFLICT,
          message: target
            ? `A record with this ${target} already exists`
            : 'A record with these values already exists',
        };
      }
      case 'P2025':
        return { status: HttpStatus.NOT_FOUND, message: 'Record not found' };
      case 'P2003':
        return {
          status: HttpStatus.CONFLICT,
          message: 'This record is referenced by other records',
        };
      default:
        this.logger.error(`Prisma ${e.code}: ${e.message}`);
        return {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          message: 'Database error',
        };
    }
  }

  private uniqueTarget(
    e: Prisma.PrismaClientKnownRequestError,
  ): string | undefined {
    const meta = e.meta;
    // Prisma 7 driver adapters report the constraint under driverAdapterError
    const adapter = meta?.driverAdapterError as
      | { cause?: { constraint?: { fields?: string[]; index?: string } } }
      | undefined;
    const raw: unknown =
      meta?.target ??
      adapter?.cause?.constraint?.fields ??
      adapter?.cause?.constraint?.index;
    const text = Array.isArray(raw)
      ? raw.join(', ')
      : typeof raw === 'string'
        ? raw
        : undefined;
    if (!text) return undefined;
    // MySQL index names look like `Service_slug_key`
    return text
      .replace(/^\w+?_/, '')
      .replace(/_key$/, '')
      .replace(/`/g, '');
  }
}
