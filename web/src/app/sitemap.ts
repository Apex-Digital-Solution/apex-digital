import type { MetadataRoute } from "next"
import { getSitemap } from "@/lib/api"
import { LOCALES } from "@/lib/i18n"
import { pagePath } from "@/lib/links"
import { absoluteUrl } from "@/lib/seo"

const PRIORITY: Record<string, number> = { home: 1, services: 0.9, projects: 0.8, about: 0.8, approach: 0.7, contact: 0.7, blog: 0.7 }

/** sitemap.xml: every page, service and post in both languages, with hreflang alternates. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const data = await getSitemap().catch(() => ({ pages: [], services: [], posts: [] }))

  const entry = (path: string, lastModified: string, priority: number, changeFrequency: "weekly" | "monthly") =>
    LOCALES.map((locale) => ({
      url: absoluteUrl(`/${locale}${path === "/" ? "" : path}`),
      lastModified,
      changeFrequency,
      priority,
      alternates: {
        languages: Object.fromEntries(LOCALES.map((l) => [l, absoluteUrl(`/${l}${path === "/" ? "" : path}`)])),
      },
    }))

  return [
    ...data.pages.flatMap((p) => entry(pagePath(p.key), p.updatedAt, PRIORITY[p.key] ?? 0.6, "weekly")),
    ...data.services.flatMap((s) => entry(`/services/${s.slug}`, s.updatedAt, 0.8, "monthly")),
    ...data.posts.flatMap((p) => entry(`/blog/${p.slug}`, p.updatedAt, 0.6, "monthly")),
  ]
}
