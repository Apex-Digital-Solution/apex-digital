import { PrismaService } from '../../prisma/prisma.service';
import { slugify } from './slug';

type SluggedModel = 'service' | 'project' | 'blogPost';

/**
 * Returns `preferred` (or a slug from `title`) made unique within the model by
 * appending `-2`, `-3`… An explicitly requested slug that is taken is left to the
 * unique constraint so the client gets a clear 409.
 */
export async function resolveSlug(
  prisma: PrismaService,
  model: SluggedModel,
  preferred: string | undefined,
  title: string,
  excludeId?: number,
): Promise<string> {
  if (preferred) return preferred;
  const base =
    slugify(title) || `${model.toLowerCase()}-${Date.now().toString(36)}`;
  for (let i = 1; i < 200; i++) {
    const candidate = i === 1 ? base : `${base.slice(0, 115)}-${i}`;
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    const existing = (await (prisma[model] as any).findUnique({
      where: { slug: candidate },
      select: { id: true },
    })) as {
      id: number;
    } | null;
    if (!existing || existing.id === excludeId) return candidate;
  }
  return `${base.slice(0, 100)}-${Date.now().toString(36)}`;
}
