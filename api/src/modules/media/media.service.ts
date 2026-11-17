import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import sharp from 'sharp';
import { NEWEST_FIRST, Paginated, skipTake } from '../../common/dto/pagination';
import { assertFound } from '../../common/utils/prisma-helpers';
import { Prisma } from '../../generated/prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { MediaListQueryDto, UpdateMediaDto } from './dto/media.dto';
import { StorageService } from './storage.service';

const RASTER_FORMATS = ['jpeg', 'png', 'webp', 'avif', 'gif'] as const;
type RasterFormat = (typeof RASTER_FORMATS)[number];
const MAX_DIMENSION = 2560;

/** Patterns that make an SVG unsafe to serve (scripts, event handlers, external entities). */
const UNSAFE_SVG =
  /<script|<foreignObject|<!ENTITY|<!DOCTYPE|\son[a-z]+\s*=|javascript:|data:text\/html|xlink:href\s*=\s*["']\s*https?:/i;

interface ProcessedFile {
  buffer: Buffer;
  ext: string;
  mimeType: string;
  width?: number;
  height?: number;
}

@Injectable()
export class MediaService {
  private readonly logger = new Logger(MediaService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  async list(query: MediaListQueryDto) {
    const where: Prisma.MediaWhereInput = {
      ...(query.search ? { originalName: { contains: query.search } } : {}),
      ...(query.kind === 'svg' ? { mimeType: 'image/svg+xml' } : {}),
      ...(query.kind === 'image' ? { mimeType: { not: 'image/svg+xml' } } : {}),
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.media.findMany({
        where,
        orderBy: NEWEST_FIRST,
        ...skipTake(query),
      }),
      this.prisma.media.count({ where }),
    ]);
    return Paginated.of(data, total, query);
  }

  async findOne(id: number) {
    return assertFound(
      await this.prisma.media.findUnique({ where: { id } }),
      'Media',
    );
  }

  async upload(
    file: Express.Multer.File | undefined,
    userId: number,
    alt?: { en?: string; my?: string },
  ) {
    if (!file)
      throw new BadRequestException(
        'A file is required (multipart field "file")',
      );
    const processed = await this.process(file);
    const filename = `${randomUUID()}.${processed.ext}`;
    await this.storage.save(filename, processed.buffer);

    try {
      return await this.prisma.media.create({
        data: {
          filename,
          originalName: this.safeName(file.originalname),
          mimeType: processed.mimeType,
          size: processed.buffer.length,
          width: processed.width,
          height: processed.height,
          alt: {
            en: (alt?.en ?? '').slice(0, 300),
            my: (alt?.my ?? '').slice(0, 300),
          },
          createdById: userId,
        },
      });
    } catch (err) {
      await this.storage.delete(filename);
      throw err;
    }
  }

  async update(id: number, dto: UpdateMediaDto) {
    await this.findOne(id);
    return this.prisma.media.update({
      where: { id },
      data: { alt: dto.alt ? { ...dto.alt } : undefined },
    });
  }

  async remove(id: number) {
    const media = await this.findOne(id);
    // relations are `onDelete: SetNull`, so content referencing it simply loses the image
    await this.prisma.media.delete({ where: { id } });
    await this.storage
      .delete(media.filename)
      .catch((err) => this.logger.warn(`Could not delete file: ${err}`));
    return { deleted: true };
  }

  /** Validates by content (not by extension) and re-encodes rasters to strip metadata. */
  private async process(file: Express.Multer.File): Promise<ProcessedFile> {
    const head = file.buffer.subarray(0, 1024).toString('utf8').trimStart();
    if (
      head.startsWith('<?xml') ||
      head.startsWith('<svg') ||
      file.mimetype === 'image/svg+xml'
    ) {
      return this.processSvg(file.buffer);
    }

    let format: string | undefined;
    try {
      format = (await sharp(file.buffer).metadata()).format;
    } catch {
      throw new BadRequestException('The file is not a supported image');
    }
    if (!format || !(RASTER_FORMATS as readonly string[]).includes(format)) {
      throw new BadRequestException(
        'Only JPEG, PNG, WebP, AVIF, GIF and SVG images are allowed',
      );
    }

    const fmt = format as RasterFormat;
    let pipeline = sharp(file.buffer, {
      animated: fmt === 'gif' || fmt === 'webp',
    })
      .rotate() // honour EXIF orientation before metadata is dropped
      .resize({
        width: MAX_DIMENSION,
        height: MAX_DIMENSION,
        fit: 'inside',
        withoutEnlargement: true,
      });
    pipeline =
      fmt === 'jpeg'
        ? pipeline.jpeg({ quality: 85, mozjpeg: true })
        : fmt === 'png'
          ? pipeline.png({ compressionLevel: 9 })
          : fmt === 'webp'
            ? pipeline.webp({ quality: 85 })
            : fmt === 'avif'
              ? pipeline.avif({ quality: 60 })
              : pipeline.gif();
    const { data, info } = await pipeline.toBuffer({ resolveWithObject: true });
    return {
      buffer: data,
      ext: fmt === 'jpeg' ? 'jpg' : fmt,
      mimeType: `image/${fmt}`,
      width: info.width,
      height: info.pageHeight ?? info.height,
    };
  }

  private processSvg(buffer: Buffer): ProcessedFile {
    const text = buffer.toString('utf8');
    if (!/<svg[\s>]/i.test(text))
      throw new BadRequestException('Invalid SVG file');
    if (UNSAFE_SVG.test(text)) {
      throw new BadRequestException(
        'SVG contains scripts, event handlers or external references and was rejected',
      );
    }
    const viewBox =
      /viewBox\s*=\s*["']\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(
        text,
      );
    return {
      buffer,
      ext: 'svg',
      mimeType: 'image/svg+xml',
      width: viewBox ? Math.round(Number(viewBox[1])) : undefined,
      height: viewBox ? Math.round(Number(viewBox[2])) : undefined,
    };
  }

  private safeName(name: string) {
    // multer decodes names as latin1; restore UTF-8 (Burmese file names) and strip paths
    const decoded = Buffer.from(name, 'latin1').toString('utf8');
    return (
      decoded
        .replace(/[/\\]/g, '_')
        // eslint-disable-next-line no-control-regex -- stripping control characters is intended
        .replace(/[\u0000-\u001f]/g, '')
        .slice(0, 255) || 'upload'
    );
  }
}
