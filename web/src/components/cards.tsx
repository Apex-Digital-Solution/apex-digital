import { ArrowUpRight } from "lucide-react"
import Link from "next/link"
import { AppImage } from "@/components/ui/app-image"
import { Icon } from "@/components/ui/icon"
import type { Locale } from "@/lib/i18n"
import { localeHref } from "@/lib/links"
import type { PostCard as Post, ProjectCard as Project, ServiceCard as Service } from "@/lib/types"
import { cn, formatDate } from "@/lib/utils"

/** Service tile; `large` shows the feature list (used for the first bento cell). */
export function ServiceCard({ service, locale, cta, large }: { service: Service; locale: Locale; cta: string; large?: boolean }) {
  return (
    <Link
      href={localeHref(locale, `/services/${service.slug}`)}
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-[24px] border border-hairline bg-surface p-7 transition-all duration-500 ease-apex hover:-translate-y-1 hover:border-primary-container-strong hover:shadow-[0_24px_50px_-28px_rgb(0_102_204/0.45)] sm:p-8",
        large && "lg:p-10",
      )}
    >
      <span
        className="pointer-events-none absolute -top-24 -right-24 size-56 rounded-full bg-primary-container-pale opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
        aria-hidden
      />
      <span className="relative grid size-14 place-items-center rounded-2xl bg-primary-container-pale text-primary transition-all duration-500 ease-apex group-hover:rotate-[-6deg] group-hover:bg-primary group-hover:text-white">
        <Icon icon={service.icon} className="size-6" />
      </span>
      <h3 className={cn("relative mt-8 font-bold text-ink", large ? "text-headline-md" : "text-title-lg")}>{service.title}</h3>
      <p className="relative mt-3 text-body-md text-ink-variant">{service.summary}</p>
      {service.features && service.features.length > 0 && (
        <ul className={cn("relative mt-6 grid gap-2.5 border-t border-hairline pt-6", large && "sm:grid-cols-2")}>
          {(large ? service.features : service.features.slice(0, 3)).map((f) => (
            <li key={f} className="flex items-start gap-2.5 text-[14px] font-medium text-ink">
              <span className="mt-2 h-1.5 w-3 shrink-0 rounded-full bg-primary" aria-hidden />
              {f}
            </li>
          ))}
        </ul>
      )}
      <span className="relative mt-auto inline-flex items-center gap-1.5 pt-8 text-[14px] font-semibold text-primary">
        {cta}
        <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>
    </Link>
  )
}

export function ProjectCard({ project, priority, labels }: { project: Project; priority?: boolean; labels: { visit: string } }) {
  const body = (
    <>
      <div className="relative aspect-[16/10] overflow-hidden rounded-[22px] bg-surface-container">
        <AppImage
          media={project.cover}
          alt={project.title}
          fill
          priority={priority}
          sizes="(min-width: 1024px) 600px, 100vw"
          className="object-cover transition-transform duration-[1.2s] ease-apex group-hover:scale-[1.04]"
        />
        {project.service && (
          <span className="absolute top-4 left-4 rounded-full bg-surface/90 px-3 py-1.5 text-[12px] font-semibold text-ink backdrop-blur">
            {project.service.title}
          </span>
        )}
        {project.liveUrl && (
          <span className="absolute right-4 bottom-4 grid size-11 translate-y-2 place-items-center rounded-full bg-primary text-white opacity-0 transition-all duration-500 ease-apex group-hover:translate-y-0 group-hover:opacity-100">
            <ArrowUpRight className="size-5" aria-label={labels.visit} />
          </span>
        )}
      </div>
      <div className="mt-5 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-title-lg font-bold text-ink">{project.title}</h3>
          <p className="mt-1 text-[14px] text-ink-muted">{[project.client?.name, project.year].filter(Boolean).join(" · ")}</p>
        </div>
      </div>
      <p className="mt-3 text-body-md text-ink-variant">{project.summary}</p>
      {project.highlights && project.highlights.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2">
          {project.highlights.map((h) => (
            <li key={h} className="rounded-full bg-success-container px-3 py-1 text-[12px] font-semibold text-success">
              {h}
            </li>
          ))}
        </ul>
      )}
    </>
  )
  return project.liveUrl ? (
    <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="group block">
      {body}
    </a>
  ) : (
    <div className="group">{body}</div>
  )
}

export function PostCard({ post, locale }: { post: Post; locale: Locale }) {
  return (
    <Link href={localeHref(locale, `/blog/${post.slug}`)} className="group flex h-full flex-col">
      <div className="relative aspect-[16/10] overflow-hidden rounded-[22px] bg-surface-container">
        <AppImage
          media={post.cover}
          alt={post.title}
          fill
          sizes="(min-width: 1024px) 400px, 100vw"
          className="object-cover transition-transform duration-[1.2s] ease-apex group-hover:scale-[1.04]"
        />
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-ink-muted">
        <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, locale)}</time>
        {post.tags?.slice(0, 2).map((t) => (
          <span key={t} className="rounded-full bg-surface-container px-2.5 py-0.5 font-semibold text-ink-variant">
            #{t}
          </span>
        ))}
      </div>
      <h3 className="mt-3 text-title-lg font-bold text-ink transition-colors group-hover:text-primary">{post.title}</h3>
      <p className="mt-2 line-clamp-3 text-body-md text-ink-variant">{post.excerpt}</p>
    </Link>
  )
}
