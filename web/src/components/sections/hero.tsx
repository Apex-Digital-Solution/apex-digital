import { Reveal, WordReveal } from "@/components/motion/reveal"
import { AppImage } from "@/components/ui/app-image"
import { ButtonLink } from "@/components/ui/button-link"
import { Icon } from "@/components/ui/icon"
import { Container } from "@/components/ui/section-heading"
import type { ProjectCard, Section, Stat } from "@/lib/types"
import { cn } from "@/lib/utils"

function ShowcaseColumn({ projects, reverse, className }: { projects: ProjectCard[]; reverse?: boolean; className?: string }) {
  // duplicated once so the CSS marquee can loop seamlessly
  const items = [...projects, ...projects]
  return (
    <div className={cn("group/col relative overflow-hidden", className)}>
      <ul
        className={cn("flex flex-col group-hover/col:[animation-play-state:paused]", reverse ? "animate-marquee-y-reverse" : "animate-marquee-y")}
        style={{ ["--marquee-duration" as string]: `${projects.length * 9}s` }}
      >
        {items.map((p, i) => (
          <li
            key={`${p.id}-${i}`}
            aria-hidden={i >= projects.length}
            className="mb-4 overflow-hidden rounded-[22px] border border-hairline bg-surface shadow-[0_20px_40px_-28px_rgb(15_23_42/0.35)]"
          >
            <div className="relative aspect-[4/3] bg-surface-container">
              <AppImage media={p.cover} alt={p.title} fill sizes="280px" className="object-cover" priority={i < 2} />
            </div>
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <span className="truncate text-[13px] font-semibold text-ink">{p.client?.name ?? p.title}</span>
              {p.service && <span className="shrink-0 rounded-full bg-primary-container-pale px-2 py-0.5 text-[11px] font-semibold text-on-primary-container">{p.service.title.split(" ")[0]}</span>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Home hero: headline that writes itself in, CTAs, trust badges, and a live wall of real project covers. */
export function Hero({
  section,
  projects,
  stat,
  startHref,
  secondaryHref,
}: {
  section: Section
  projects: ProjectCard[]
  stat?: Stat
  startHref: string
  secondaryHref: string | null
}) {
  const title = section.title ?? ""
  const half = Math.ceil(projects.length / 2)
  return (
    <section className="relative overflow-hidden pt-28 pb-14 sm:pt-32 lg:pt-28 lg:pb-16">
      <div className="bg-blueprint pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_30%_20%,black_20%,transparent_70%)]" aria-hidden />
      <div className="pointer-events-none absolute -top-40 right-[-10%] size-[640px] rounded-full bg-primary-container-pale blur-3xl" aria-hidden />
      <Container className="relative grid items-center gap-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
        <div>
          {section.eyebrow && (
            <Reveal>
              <span className="inline-flex items-center gap-2.5 rounded-full border border-hairline bg-surface/80 py-1.5 pr-4 pl-2 text-[13px] font-semibold text-ink-variant backdrop-blur">
                <span className="relative grid size-5 place-items-center">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary/30" />
                  <span className="relative size-2 rounded-full bg-primary" />
                </span>
                {section.eyebrow}
              </span>
            </Reveal>
          )}
          <WordReveal text={title} highlight={["apex", "အထွတ်အထိပ်သို့"]} delay={0.1} className="mt-6 text-display font-extrabold text-balance text-ink" />
          {section.subtitle && (
            <Reveal delay={0.45}>
              <p className="mt-5 max-w-xl text-[clamp(1rem,1.25vw,1.15rem)] leading-relaxed text-ink-variant">{section.subtitle}</p>
            </Reveal>
          )}
          <Reveal delay={0.6} className="mt-8 flex flex-wrap gap-3">
            {section.ctaLabel && (
              <ButtonLink href={startHref} size="lg">
                {section.ctaLabel}
              </ButtonLink>
            )}
            {section.secondaryCtaLabel && secondaryHref && (
              <ButtonLink href={secondaryHref} size="lg" variant="outline" arrow={false}>
                {section.secondaryCtaLabel}
              </ButtonLink>
            )}
          </Reveal>
          {section.items && section.items.length > 0 && (
            <Reveal delay={0.75}>
              <ul className="mt-9 flex flex-wrap gap-x-7 gap-y-3 border-t border-hairline pt-6">
                {section.items.map((item) => (
                  <li key={item.title} className="flex items-center gap-2.5 text-[14px] font-semibold text-ink">
                    <span className="grid size-8 place-items-center rounded-full bg-primary-container-pale text-primary">
                      <Icon icon={item.icon} className="size-4" />
                    </span>
                    {item.title}
                  </li>
                ))}
              </ul>
            </Reveal>
          )}
        </div>

        {projects.length > 0 && (
          <Reveal delay={0.3} y={40} className="relative hidden h-[min(560px,calc(100svh-150px))] min-h-[440px] lg:block">
            <div className="mask-fade-y grid h-full grid-cols-2 gap-4">
              <ShowcaseColumn projects={projects.slice(0, half)} />
              <ShowcaseColumn projects={projects.slice(half).length ? projects.slice(half) : projects} reverse className="mt-10" />
            </div>
            {stat && (
              <div className="animate-float absolute top-1/2 -left-10 rounded-2xl border border-hairline bg-surface/95 px-5 py-4 shadow-[0_24px_50px_-24px_rgb(15_23_42/0.4)] backdrop-blur">
                <p className="text-[32px] leading-none font-extrabold text-primary">
                  {stat.prefix}
                  {stat.value}
                  {stat.suffix}
                </p>
                <p className="mt-1.5 text-[13px] font-semibold text-ink-variant">{stat.label}</p>
              </div>
            )}
          </Reveal>
        )}
      </Container>

      {/* Mobile / tablet: covers as a horizontal strip */}
      {projects.length > 0 && (
        <div className="mask-fade-x relative mt-14 overflow-hidden lg:hidden" aria-hidden>
          <ul className="animate-marquee flex w-max" style={{ ["--marquee-duration" as string]: `${projects.length * 7}s` }}>
            {[...projects, ...projects].map((p, i) => (
              <li key={`${p.id}-${i}`} className="relative mr-4 aspect-[4/3] w-64 shrink-0 overflow-hidden rounded-[20px] border border-hairline bg-surface-container">
                <AppImage media={p.cover} alt="" fill sizes="256px" className="object-cover" />
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
