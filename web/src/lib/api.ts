import "server-only"
import { cacheLife, cacheTag } from "next/cache"
import type { Locale } from "./i18n"
import type {
  ApproachStep,
  Client,
  Faq,
  Page,
  PostCard,
  PostDetail,
  ProjectCard,
  ServiceCard,
  ServiceDetail,
  Site,
  Stat,
  TeamMember,
  Testimonial,
} from "./types"

/**
 * Server-side access to the public content API.
 *
 * Every function is cached with `use cache` and tagged with the admin modules it reads.
 * When content changes, the API calls /api/revalidate with those module names, which
 * expires exactly the affected pages. `cacheLife` is only a safety net.
 */
const API_URL = (process.env.API_URL ?? "http://localhost:4000/api/v1").replace(/\/$/, "")
const SERVER_KEY = process.env.REVALIDATE_SECRET

export class NotFoundError extends Error {}

async function get<T>(path: string, locale?: Locale): Promise<T> {
  const url = new URL(API_URL + path)
  if (locale) url.searchParams.set("locale", locale)
  const res = await fetch(url, {
    headers: { Accept: "application/json", ...(SERVER_KEY ? { "x-apex-server-key": SERVER_KEY } : {}) },
    signal: AbortSignal.timeout(10_000),
  })
  if (res.status === 404) throw new NotFoundError(path)
  if (!res.ok) throw new Error(`API ${res.status} for ${path}`)
  return ((await res.json()) as { data: T }).data
}

/** Tags = admin permission modules (see api/src/common/permissions). `media` touches every image. */
const tags = (...modules: string[]) => cacheTag("all", "media", ...modules)

export async function getSite(locale: Locale) {
  "use cache"
  cacheLife("days")
  tags("settings", "contact_info", "pages", "services")
  return get<Site>("/public/site", locale)
}

export async function getHome(locale: Locale) {
  "use cache"
  cacheLife("days")
  tags("pages", "stats", "services", "approach", "projects", "clients", "testimonials", "faqs", "blog")
  return get<{
    page: Page
    stats: Stat[]
    services: ServiceCard[]
    steps: ApproachStep[]
    projects: ProjectCard[]
    clients: Client[]
    testimonials: Testimonial[]
    faqs: Faq[]
    posts: PostCard[]
  }>("/public/home", locale)
}

export async function getAbout(locale: Locale) {
  "use cache"
  cacheLife("days")
  tags("pages", "team", "stats", "clients")
  return get<{ page: Page; team: TeamMember[]; stats: Stat[]; clients: Client[] }>("/public/about", locale)
}

export async function getApproach(locale: Locale) {
  "use cache"
  cacheLife("days")
  tags("pages", "approach", "faqs")
  return get<{ page: Page; steps: ApproachStep[]; faqs: Faq[] }>("/public/approach", locale)
}

export async function getServices(locale: Locale) {
  "use cache"
  cacheLife("days")
  tags("pages", "services")
  return get<{ page: Page; services: ServiceCard[] }>("/public/services", locale)
}

export async function getService(locale: Locale, slug: string) {
  "use cache"
  cacheLife("days")
  tags("services", "projects", `service:${slug}`)
  try {
    return await get<{ service: ServiceDetail; projects: ProjectCard[]; otherServices: Omit<ServiceCard, "id" | "features" | "image">[] }>(
      `/public/services/${encodeURIComponent(slug)}`,
      locale,
    )
  } catch (err) {
    if (err instanceof NotFoundError) return null
    throw err
  }
}

export async function getProjects(locale: Locale) {
  "use cache"
  cacheLife("days")
  tags("pages", "projects", "services", "clients")
  return get<{ page: Page; projects: ProjectCard[]; filters: { slug: string; title: string }[]; clients: Client[] }>("/public/projects", locale)
}

export async function getBlog(locale: Locale) {
  "use cache"
  cacheLife("hours") // scheduled posts go live on their publish date
  tags("pages", "blog")
  return get<{ page: Page; posts: PostCard[]; tags: string[] }>("/public/blog?pageSize=24", locale)
}

export async function getPost(locale: Locale, slug: string) {
  "use cache"
  cacheLife("hours")
  tags("blog", `post:${slug}`)
  try {
    return await get<{ post: PostDetail; related: PostCard[] }>(`/public/blog/${encodeURIComponent(slug)}`, locale)
  } catch (err) {
    if (err instanceof NotFoundError) return null
    throw err
  }
}

export async function getContact(locale: Locale) {
  "use cache"
  cacheLife("days")
  tags("pages", "contact_info", "services")
  return get<{ page: Page; contact: Site["contact"]; services: { slug: string; title: string }[] }>("/public/contact", locale)
}

export async function getSitemap() {
  "use cache"
  cacheLife("hours")
  tags("pages", "services", "blog")
  return get<{
    pages: { key: string; updatedAt: string }[]
    services: { slug: string; updatedAt: string }[]
    posts: { slug: string; updatedAt: string }[]
  }>("/public/sitemap")
}

/** Slugs for generateStaticParams; never fails the build if the API is unreachable. */
export async function getSlugs(kind: "services" | "posts"): Promise<string[]> {
  try {
    const map = await getSitemap()
    return map[kind].map((x) => x.slug)
  } catch {
    return []
  }
}
