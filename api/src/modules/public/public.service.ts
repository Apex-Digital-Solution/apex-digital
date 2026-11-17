import { Injectable, NotFoundException } from '@nestjs/common';
import { Locale, localize } from '../../common/i18n/localized';
import { MEDIA_SELECT } from '../../common/utils/prisma-helpers';
import { Prisma } from '../../generated/prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { SITE_SETTINGS_INCLUDE } from '../content/settings/settings.service';

const ORDERED = [{ sortOrder: 'asc' as const }, { id: 'asc' as const }];
const PUBLISHED = { isPublished: true };

const SERVICE_CARD = {
  id: true,
  slug: true,
  title: true,
  summary: true,
  icon: true,
  features: true,
  image: { select: MEDIA_SELECT },
} satisfies Prisma.ServiceSelect;

const PROJECT_CARD = {
  id: true,
  slug: true,
  title: true,
  summary: true,
  highlights: true,
  techStack: true,
  liveUrl: true,
  year: true,
  isFeatured: true,
  cover: { select: MEDIA_SELECT },
  service: { select: { slug: true, title: true } },
  client: {
    select: { name: true, websiteUrl: true, logo: { select: MEDIA_SELECT } },
  },
} satisfies Prisma.ProjectSelect;

const CLIENT_CARD = {
  id: true,
  name: true,
  websiteUrl: true,
  industry: true,
  logo: { select: MEDIA_SELECT },
} satisfies Prisma.ClientSelect;

const POST_CARD = {
  id: true,
  slug: true,
  title: true,
  excerpt: true,
  tags: true,
  publishedAt: true,
  updatedAt: true,
  cover: { select: MEDIA_SELECT },
  author: { select: { name: true } },
} satisfies Prisma.BlogPostSelect;

/** Live = published and not scheduled in the future. */
const livePost = (): Prisma.BlogPostWhereInput => ({
  status: 'PUBLISHED',
  publishedAt: { lte: new Date() },
});

/**
 * Read-only, published-only content for the marketing website.
 * Every response is resolved to a single language (`localize`).
 */
@Injectable()
export class PublicService {
  constructor(private readonly prisma: PrismaService) {}

  async site(locale: Locale) {
    const [settings, contact, pages, services] = await Promise.all([
      this.prisma.siteSettings.findUniqueOrThrow({
        where: { id: 1 },
        include: SITE_SETTINGS_INCLUDE,
      }),
      this.prisma.contactInfo.findUniqueOrThrow({ where: { id: 1 } }),
      this.prisma.page.findMany({
        orderBy: ORDERED,
        select: { key: true, navLabel: true, showInNav: true, sortOrder: true },
      }),
      this.prisma.service.findMany({
        where: PUBLISHED,
        orderBy: ORDERED,
        select: { slug: true, title: true, icon: true },
      }),
    ]);
    const { updatedAt: _u, id: _i, ...siteSettings } = settings;
    return localize(
      {
        locale,
        locales: ['en', 'my'],
        settings: siteSettings,
        contact,
        navigation: pages,
        services,
      },
      locale,
    );
  }

  async page(key: string, locale: Locale) {
    return localize(await this.loadPage(key), locale);
  }

  async home(locale: Locale) {
    const [
      page,
      stats,
      services,
      steps,
      projects,
      clients,
      testimonials,
      faqs,
      posts,
    ] = await Promise.all([
      this.loadPage('home'),
      this.prisma.stat.findMany({ where: PUBLISHED, orderBy: ORDERED }),
      this.prisma.service.findMany({
        where: { ...PUBLISHED, isFeatured: true },
        orderBy: ORDERED,
        select: SERVICE_CARD,
      }),
      this.prisma.approachStep.findMany({ where: PUBLISHED, orderBy: ORDERED }),
      this.prisma.project.findMany({
        where: { ...PUBLISHED, isFeatured: true },
        orderBy: ORDERED,
        take: 6,
        select: PROJECT_CARD,
      }),
      this.prisma.client.findMany({
        where: PUBLISHED,
        orderBy: ORDERED,
        select: CLIENT_CARD,
      }),
      this.prisma.testimonial.findMany({
        where: PUBLISHED,
        orderBy: ORDERED,
        include: { avatar: { select: MEDIA_SELECT } },
      }),
      this.prisma.faq.findMany({ where: PUBLISHED, orderBy: ORDERED }),
      this.prisma.blogPost.findMany({
        where: livePost(),
        orderBy: { publishedAt: 'desc' },
        take: 3,
        select: POST_CARD,
      }),
    ]);
    return localize(
      {
        page,
        stats,
        services,
        steps,
        projects,
        clients,
        testimonials,
        faqs,
        posts,
      },
      locale,
    );
  }

  async about(locale: Locale) {
    const [page, team, stats, clients] = await Promise.all([
      this.loadPage('about'),
      this.prisma.teamMember.findMany({
        where: PUBLISHED,
        orderBy: ORDERED,
        include: { photo: { select: MEDIA_SELECT } },
      }),
      this.prisma.stat.findMany({ where: PUBLISHED, orderBy: ORDERED }),
      this.prisma.client.findMany({
        where: PUBLISHED,
        orderBy: ORDERED,
        select: CLIENT_CARD,
      }),
    ]);
    return localize({ page, team, stats, clients }, locale);
  }

  async approach(locale: Locale) {
    const [page, steps, faqs] = await Promise.all([
      this.loadPage('approach'),
      this.prisma.approachStep.findMany({ where: PUBLISHED, orderBy: ORDERED }),
      this.prisma.faq.findMany({ where: PUBLISHED, orderBy: ORDERED }),
    ]);
    return localize({ page, steps, faqs }, locale);
  }

  async services(locale: Locale) {
    const [page, services] = await Promise.all([
      this.loadPage('services'),
      this.prisma.service.findMany({
        where: PUBLISHED,
        orderBy: ORDERED,
        select: SERVICE_CARD,
      }),
    ]);
    return localize({ page, services }, locale);
  }

  async service(slug: string, locale: Locale) {
    const service = await this.prisma.service.findFirst({
      where: { slug, ...PUBLISHED },
      select: {
        ...SERVICE_CARD,
        description: true,
        seoTitle: true,
        seoDescription: true,
        updatedAt: true,
      },
    });
    if (!service) throw new NotFoundException('Service not found');
    const [projects, others] = await Promise.all([
      this.prisma.project.findMany({
        where: { ...PUBLISHED, service: { slug } },
        orderBy: ORDERED,
        take: 6,
        select: PROJECT_CARD,
      }),
      this.prisma.service.findMany({
        where: { ...PUBLISHED, NOT: { slug } },
        orderBy: ORDERED,
        select: { slug: true, title: true, summary: true, icon: true },
      }),
    ]);
    return localize({ service, projects, otherServices: others }, locale);
  }

  async projects(locale: Locale, serviceSlug?: string) {
    const [page, projects, services, clients] = await Promise.all([
      this.loadPage('projects'),
      this.prisma.project.findMany({
        where: {
          ...PUBLISHED,
          ...(serviceSlug ? { service: { slug: serviceSlug } } : {}),
        },
        orderBy: ORDERED,
        select: PROJECT_CARD,
      }),
      // only services that actually have projects make sense as filters
      this.prisma.service.findMany({
        where: { ...PUBLISHED, projects: { some: PUBLISHED } },
        orderBy: ORDERED,
        select: { slug: true, title: true },
      }),
      this.prisma.client.findMany({
        where: PUBLISHED,
        orderBy: ORDERED,
        select: CLIENT_CARD,
      }),
    ]);
    return localize({ page, projects, filters: services, clients }, locale);
  }

  async blog(
    locale: Locale,
    query: { page: number; pageSize: number; tag?: string },
  ) {
    const where: Prisma.BlogPostWhereInput = {
      ...livePost(),
      ...(query.tag ? { tags: { array_contains: [query.tag] } } : {}),
    };
    const [page, posts, total, tagRows] = await Promise.all([
      this.loadPage('blog'),
      this.prisma.blogPost.findMany({
        where,
        orderBy: [{ publishedAt: 'desc' }, { id: 'desc' }],
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
        select: POST_CARD,
      }),
      this.prisma.blogPost.count({ where }),
      this.prisma.blogPost.findMany({
        where: livePost(),
        select: { tags: true },
      }),
    ]);
    const tags = [
      ...new Set(
        tagRows.flatMap((r) =>
          Array.isArray(r.tags) ? (r.tags as string[]) : [],
        ),
      ),
    ].sort();
    return localize(
      {
        page,
        posts,
        tags,
        meta: {
          page: query.page,
          pageSize: query.pageSize,
          total,
          totalPages: Math.max(1, Math.ceil(total / query.pageSize)),
        },
      },
      locale,
    );
  }

  async post(slug: string, locale: Locale) {
    const post = await this.prisma.blogPost.findFirst({
      where: { slug, ...livePost() },
      select: {
        ...POST_CARD,
        content: true,
        seoTitle: true,
        seoDescription: true,
      },
    });
    if (!post) throw new NotFoundException('Post not found');
    const related = await this.prisma.blogPost.findMany({
      where: { ...livePost(), NOT: { slug } },
      orderBy: { publishedAt: 'desc' },
      take: 3,
      select: POST_CARD,
    });
    return localize({ post, related }, locale);
  }

  async contact(locale: Locale) {
    const [page, contact, services] = await Promise.all([
      this.loadPage('contact'),
      this.prisma.contactInfo.findUniqueOrThrow({ where: { id: 1 } }),
      this.prisma.service.findMany({
        where: PUBLISHED,
        orderBy: ORDERED,
        select: { slug: true, title: true },
      }),
    ]);
    return localize({ page, contact, services }, locale);
  }

  /** Everything the website needs to build sitemap.xml (both locales share slugs). */
  async sitemap() {
    const [pages, services, posts] = await Promise.all([
      this.prisma.page.findMany({ select: { key: true, updatedAt: true } }),
      this.prisma.service.findMany({
        where: PUBLISHED,
        select: { slug: true, updatedAt: true },
      }),
      this.prisma.blogPost.findMany({
        where: livePost(),
        select: { slug: true, updatedAt: true },
      }),
    ]);
    return { pages, services, posts };
  }

  /** Page SEO + its visible sections keyed by section key. */
  private async loadPage(key: string) {
    const page = await this.prisma.page.findUnique({
      where: { key },
      select: {
        key: true,
        navLabel: true,
        seoTitle: true,
        seoDescription: true,
        updatedAt: true,
        ogImage: { select: MEDIA_SELECT },
        sections: {
          where: { isVisible: true },
          orderBy: ORDERED,
          select: {
            key: true,
            eyebrow: true,
            title: true,
            subtitle: true,
            body: true,
            ctaLabel: true,
            ctaUrl: true,
            secondaryCtaLabel: true,
            secondaryCtaUrl: true,
            items: true,
            image: { select: MEDIA_SELECT },
          },
        },
      },
    });
    if (!page) throw new NotFoundException('Page not found');
    const { sections, ...rest } = page;
    return {
      ...rest,
      sections: Object.fromEntries(sections.map((s) => [s.key, s])),
    };
  }
}
