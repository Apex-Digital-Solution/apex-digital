import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { basename, join, resolve } from 'node:path';

/**
 * Storage driver for uploaded files. Local disk today; swap this class for an
 * S3-compatible implementation without touching the media service.
 */
@Injectable()
export class StorageService implements OnModuleInit {
  private readonly root: string;

  constructor(config: ConfigService) {
    this.root = resolve(config.getOrThrow<string>('UPLOAD_DIR'));
  }

  async onModuleInit() {
    await mkdir(this.root, { recursive: true });
  }

  async save(filename: string, data: Buffer) {
    await writeFile(this.pathFor(filename), data, { flag: 'wx' });
  }

  async delete(filename: string) {
    await unlink(this.pathFor(filename)).catch((err: NodeJS.ErrnoException) => {
      if (err.code !== 'ENOENT') throw err;
    });
  }

  /** Never trust a stored name blindly: strip any directory component. */
  private pathFor(filename: string) {
    return join(this.root, basename(filename));
  }
}
