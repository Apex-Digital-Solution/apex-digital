/**
 * Idempotent seed: safe to run repeatedly.
 *  - Roles, permissions and the two demo users are upserted.
 *  - Singletons (site settings, contact info), pages and sections are created only when missing,
 *    so content edited in the admin panel is never overwritten.
 *  - Collections (services, projects, team...) are seeded only when their table is empty.
 *
 * Run: npm run db:seed
 */
import 'dotenv/config';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import * as argon2 from 'argon2';
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import sharp from 'sharp';
import { PrismaClient } from '../src/generated/prisma/client';
import {
  allPermissionsFor,
  CONTENT_MODULES,
} from '../src/common/permissions/permissions';
import {
  avatarSvg,
  clientLogoSvg,
  logoSvg,
  markSvg,
  ogSvg,
  projectCoverSvg,
} from './seed/assets';
import {
  APPROACH,
  CLIENTS,
  CONTACT,
  FAQS,
  PAGES,
  POSTS,
  PROJECTS,
  SERVICES,
  SITE,
  STATS,
  TAGLINE,
  TEAM,
  TESTIMONIALS,
} from './seed/content';

const url = new URL(process.env.DATABASE_URL!);
const prisma = new PrismaClient({
  adapter: new PrismaMariaDb({
    host: url.hostname,
    port: Number(url.port || 3306),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.slice(1),
    allowPublicKeyRetrieval: true,
  }),
});

const UPLOAD_DIR = resolve(process.env.UPLOAD_DIR ?? 'uploads');
const L = (en: string, my = '') => ({ en, my });
const hash = (p: string) =>
  argon2.hash(p, {
    type: argon2.argon2id as 0 | 1 | 2,
    memoryCost: 19_456,
    timeCost: 2,
    parallelism: 1,
  });

/** Writes a seed file into the upload dir and upserts its Media row (by filename). */
async function media(
  filename: string,
  data: string | Buffer,
  opts: {
    mimeType: string;
    alt: string;
    altMy?: string;
    width?: number;
    height?: number;
  },
) {
  const buffer = typeof data === 'string' ? Buffer.from(data, 'utf8') : data;
  await writeFile(join(UPLOAD_DIR, filename), buffer);
  return prisma.media.upsert({
    where: { filename },
    update: {},
    create: {
      filename,
      originalName: filename,
      mimeType: opts.mimeType,
      size: buffer.length,
      width: opts.width,
      height: opts.height,
      alt: L(opts.alt, opts.altMy ?? opts.alt),
    },
  });
}

const svg = (
  filename: string,
  content: string,
  alt: string,
  w: number,
  h: number,
  altMy?: string,
) =>
  media(filename, content, {
    mimeType: 'image/svg+xml',
    alt,
    altMy,
    width: w,
    height: h,
  });

async function webp(
  filename: string,
  svgContent: string,
  alt: string,
  w: number,
  h: number,
  altMy?: string,
) {
  const buffer = await sharp(Buffer.from(svgContent))
    .resize(w, h)
    .webp({ quality: 86 })
    .toBuffer();
  return media(filename, buffer, {
    mimeType: 'image/webp',
    alt,
    altMy,
    width: w,
    height: h,
  });
}

async function seedAccess() {
  const superAdmin = await prisma.role.upsert({
    where: { name: 'Super Admin' },
    update: { isSystem: true },
    create: {
      name: 'Super Admin',
      description: 'Full access to every module, users and roles',
      isSystem: true,
    },
  });

  const contentCreator = await prisma.role.upsert({
    where: { name: 'Content Creator' },
    update: {},
    create: {
      name: 'Content Creator',
      description: 'Creates, edits and deletes website content and media',
      permissions: { create: allPermissionsFor(CONTENT_MODULES) },
    },
  });

  const users = [
    {
      name: 'Bob',
      email: process.env.SEED_SUPERADMIN_EMAIL ?? 'bob@apex-digital.local',
      password: process.env.SEED_SUPERADMIN_PASSWORD ?? 'ApexBob!2026',
      roleId: superAdmin.id,
    },
    {
      name: 'Alice',
      email: process.env.SEED_CONTENT_EMAIL ?? 'alice@apex-digital.local',
      password: process.env.SEED_CONTENT_PASSWORD ?? 'ApexAlice!2026',
      roleId: contentCreator.id,
    },
  ];
  const created: Record<string, number> = {};
  for (const u of users) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        name: u.name,
        email: u.email,
        passwordHash: await hash(u.password),
        roleId: u.roleId,
      },
    });
    created[u.name] = user.id;
  }
  console.log(
    `✓ Roles: Super Admin, Content Creator · Users: ${users.map((u) => `${u.name} <${u.email}>`).join(', ')}`,
  );
  return created;
}

async function seedBrand() {
  const logo = await svg(
    'apex-logo.svg',
    logoSvg('color'),
    'Apex Digital logo',
    1280,
    352,
  );
  const logoWhite = await svg(
    'apex-logo-white.svg',
    logoSvg('white'),
    'Apex Digital logo',
    1280,
    352,
  );
  const mark = await svg(
    'apex-mark.svg',
    markSvg(),
    'Apex Digital icon',
    64,
    64,
  );
  const ogPng = await sharp(
    Buffer.from(
      ogSvg(TAGLINE.en, 'Websites · Web apps · Mobile apps · POS · SEO'),
    ),
  )
    .png()
    .toBuffer();
  const og = await media('apex-og.png', ogPng, {
    mimeType: 'image/png',
    alt: TAGLINE.en,
    altMy: TAGLINE.my,
    width: 1200,
    height: 630,
  });

  await prisma.siteSettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      ...SITE,
      logoId: logo.id,
      footerLogoId: logoWhite.id,
      faviconId: mark.id,
      ogImageId: og.id,
    },
  });
  await prisma.contactInfo.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, ...CONTACT },
  });
  console.log('✓ Site settings, logo, favicon, social image and contact info');
}

async function seedPages() {
  for (const [index, p] of PAGES.entries()) {
    const page = await prisma.page.upsert({
      where: { key: p.key },
      update: {},
      create: {
        key: p.key,
        navLabel: p.navLabel,
        seoTitle: p.seoTitle,
        seoDescription: p.seoDescription,
        showInNav: p.showInNav,
        sortOrder: index,
      },
    });
    for (const [sIndex, s] of p.sections.entries()) {
      await prisma.pageSection.upsert({
        where: { pageId_key: { pageId: page.id, key: s.key } },
        update: {},
        create: {
          ...s,
          pageId: page.id,
          sortOrder: sIndex,
          items: s.items ?? undefined,
        },
      });
    }
  }
  console.log(`✓ Pages: ${PAGES.map((p) => p.key).join(', ')}`);
}

async function seedCollections(authorId: number) {
  if ((await prisma.service.count()) === 0) {
    for (const [i, s] of SERVICES.entries()) {
      await prisma.service.create({
        data: {
          ...s,
          seoDescription: s.summary,
          sortOrder: i,
          isFeatured: true,
          isPublished: true,
        },
      });
    }
    console.log(`✓ ${SERVICES.length} services`);
  }

  if ((await prisma.approachStep.count()) === 0) {
    await prisma.approachStep.createMany({
      data: APPROACH.map((a, i) => ({ ...a, sortOrder: i })),
    });
    console.log(`✓ ${APPROACH.length} approach steps`);
  }

  if ((await prisma.client.count()) === 0) {
    for (const [i, c] of CLIENTS.entries()) {
      const logo = await svg(
        `client-${c.name.toLowerCase().replace(/\s+/g, '-')}.svg`,
        clientLogoSvg(c.name, c.color, c.shape),
        `${c.name} logo`,
        360,
        120,
      );
      await prisma.client.create({
        data: {
          name: c.name,
          industry: c.industry,
          logoId: logo.id,
          sortOrder: i,
        },
      });
    }
    console.log(`✓ ${CLIENTS.length} clients`);
  }

  if ((await prisma.project.count()) === 0) {
    const services = await prisma.service.findMany({
      select: { id: true, slug: true },
    });
    const clients = await prisma.client.findMany({
      select: { id: true, name: true },
    });
    for (const [i, p] of PROJECTS.entries()) {
      const cover = await webp(
        `project-${p.slug}.webp`,
        projectCoverSvg(p.cover.accent, p.cover.tint, p.cover.kind),
        `${p.title.en} — placeholder cover`,
        1600,
        1000,
      );
      await prisma.project.create({
        data: {
          slug: p.slug,
          title: p.title,
          summary: p.summary,
          highlights: [...p.highlights],
          techStack: [...p.techStack],
          year: p.year,
          coverId: cover.id,
          serviceId: services.find((s) => s.slug === p.service)?.id,
          clientId: clients.find((c) => c.name === p.client)?.id,
          isFeatured: true,
          sortOrder: i,
        },
      });
    }
    console.log(`✓ ${PROJECTS.length} projects`);
  }

  if ((await prisma.teamMember.count()) === 0) {
    for (const [i, t] of TEAM.entries()) {
      const photo = await svg(
        `team-${t.initials.toLowerCase()}.svg`,
        avatarSvg(t.initials, t.bg, t.fg),
        t.name.en,
        600,
        600,
        t.name.my,
      );
      await prisma.teamMember.create({
        data: {
          name: t.name,
          position: t.position,
          bio: t.bio,
          photoId: photo.id,
          sortOrder: i,
        },
      });
    }
    console.log(`✓ ${TEAM.length} team members`);
  }

  if ((await prisma.testimonial.count()) === 0) {
    await prisma.testimonial.createMany({
      data: TESTIMONIALS.map((t, i) => ({ ...t, rating: 5, sortOrder: i })),
    });
    console.log(`✓ ${TESTIMONIALS.length} testimonials`);
  }

  if ((await prisma.stat.count()) === 0) {
    await prisma.stat.createMany({
      data: STATS.map((s, i) => ({ ...s, sortOrder: i })),
    });
    console.log(`✓ ${STATS.length} stats`);
  }

  if ((await prisma.faq.count()) === 0) {
    await prisma.faq.createMany({
      data: FAQS.map((f, i) => ({ ...f, sortOrder: i })),
    });
    console.log(`✓ ${FAQS.length} FAQs`);
  }

  if ((await prisma.blogPost.count()) === 0) {
    for (const p of POSTS) {
      const cover = await webp(
        `blog-${p.slug}.webp`,
        projectCoverSvg(p.cover.accent, p.cover.tint, p.cover.kind),
        `${p.title.en} — cover`,
        1200,
        750,
      );
      await prisma.blogPost.create({
        data: {
          slug: p.slug,
          title: p.title,
          excerpt: p.excerpt,
          content: p.content,
          tags: [...p.tags],
          coverId: cover.id,
          authorId,
          status: 'PUBLISHED',
          publishedAt: new Date(Date.now() - p.daysAgo * 86_400_000),
          seoDescription: p.excerpt,
        },
      });
    }
    console.log(`✓ ${POSTS.length} blog posts`);
  }
}

async function main() {
  await mkdir(UPLOAD_DIR, { recursive: true });
  const users = await seedAccess();
  await seedBrand();
  await seedPages();
  await seedCollections(users.Bob);
  console.log('Seed complete.');
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
