import { Mail, Phone } from "lucide-react"
import { CountUp, Reveal } from "@/components/motion/reveal"
import { AppImage } from "@/components/ui/app-image"
import { MessengerIcon, TelegramIcon, ViberIcon } from "@/components/ui/brand-icons"
import { ButtonLink } from "@/components/ui/button-link"
import { Container, Eyebrow, SectionHeading } from "@/components/ui/section-heading"
import type { Locale } from "@/lib/i18n"
import { telHref, viberHref } from "@/lib/links"
import type { Client, Faq, Section, Site, Stat } from "@/lib/types"
import { cn } from "@/lib/utils"

/** Infinite logo strip (pauses on hover, fades at the edges). */
export function ClientMarquee({ clients, label }: { clients: Client[]; label?: string | null }) {
  if (!clients.length) return null
  const loop = [...clients, ...clients, ...clients, ...clients]
  return (
    <section className="border-y border-hairline bg-surface py-10" aria-label={label ?? "Clients"}>
      <Container>
        {label && <p className="mb-7 text-center text-label font-bold tracking-[0.14em] text-ink-muted uppercase">{label}</p>}
      </Container>
      <div className="mask-fade-x group overflow-hidden">
        <ul className="animate-marquee flex w-max items-center group-hover:[animation-play-state:paused]" style={{ ["--marquee-duration" as string]: `${clients.length * 8}s` }}>
          {loop.map((c, i) => (
            <li key={`${c.id}-${i}`} aria-hidden={i >= clients.length} className="mr-12 flex h-14 w-48 shrink-0 items-center justify-center sm:mr-16">
              {c.logo ? (
                <AppImage
                  media={c.logo}
                  alt={c.name}
                  className="h-12 w-auto opacity-70 grayscale transition duration-500 hover:opacity-100 hover:grayscale-0"
                />
              ) : (
                <span className="text-lg font-bold text-ink-muted">{c.name}</span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/** Big animated numbers with hairline dividers. */
export function StatsBand({ stats, section, locale }: { stats: Stat[]; section?: Section; locale: Locale }) {
  if (!stats.length) return null
  return (
    <section className="py-20 lg:py-28">
      <Container>
        {section?.title && <SectionHeading eyebrow={section.eyebrow} title={section.title} subtitle={section.subtitle} align="center" />}
        <dl className={cn("grid grid-cols-2 lg:grid-cols-4", section?.title && "mt-14")}>
          {stats.map((s, i) => (
            <Reveal
              key={s.id}
              delay={i * 0.08}
              className={cn(
                "flex flex-col gap-2 px-4 py-6 text-center sm:px-8",
                i % 2 === 1 && "border-l border-hairline",
                i >= 2 && "border-t border-hairline lg:border-t-0",
                i === 2 && "lg:border-l",
              )}
            >
              <dd className="order-1 text-[clamp(2.75rem,5vw,4.25rem)] leading-none font-extrabold tracking-tight text-primary">
                <CountUp value={s.value} prefix={s.prefix ?? ""} suffix={s.suffix ?? ""} />
              </dd>
              <dt className="order-2 text-[15px] font-semibold text-ink-variant" lang={locale}>
                {s.label}
              </dt>
            </Reveal>
          ))}
        </dl>
      </Container>
    </section>
  )
}

/** Accessible accordion built on <details> (works without JavaScript). */
export function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="divide-y divide-hairline border-y border-hairline">
      {faqs.map((f, i) => (
        <Reveal key={f.id} delay={i * 0.05}>
          <details className="group py-2" name="faq" open={i === 0}>
            <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-4 text-title-md font-bold text-ink [&::-webkit-details-marker]:hidden">
              {f.question}
              <span
                className="relative mt-1 grid size-7 shrink-0 place-items-center rounded-full border border-outline transition-colors group-open:border-primary group-open:bg-primary"
                aria-hidden
              >
                <span className="absolute h-0.5 w-3 rounded bg-ink transition-colors group-open:bg-white" />
                <span className="absolute h-3 w-0.5 rounded bg-ink transition-transform duration-300 group-open:scale-y-0" />
              </span>
            </summary>
            <p className="max-w-3xl pr-12 pb-5 text-body-lg text-ink-variant">{f.answer}</p>
          </details>
        </Reveal>
      ))}
    </div>
  )
}

/** Closing call to action with every direct channel. */
export function CtaBand({
  section,
  site,
  startHref,
  secondaryHref,
  labels,
}: {
  section?: Section
  site: Site
  startHref: string
  secondaryHref: string | null
  labels: { phone: string; email: string; telegram: string; viber: string; messenger: string }
}) {
  if (!section) return null
  const c = site.contact
  const channels = [
    c.messengerUrl && { href: c.messengerUrl, label: labels.messenger, icon: <MessengerIcon className="size-5" /> },
    c.telegramUrl && { href: c.telegramUrl, label: labels.telegram, icon: <TelegramIcon className="size-5" /> },
    c.viberNumber && { href: viberHref(c.viberNumber), label: labels.viber, icon: <ViberIcon className="size-5" /> },
    c.phones[0] && { href: telHref(c.phones[0]), label: c.phones[0], icon: <Phone className="size-5" /> },
    { href: `mailto:${c.email}`, label: c.email, icon: <Mail className="size-5" /> },
  ].filter(Boolean) as { href: string; label: string; icon: React.ReactNode }[]

  return (
    <section className="px-3 pb-20 sm:px-5 lg:pb-28">
      <Reveal className="relative mx-auto max-w-[1300px] overflow-hidden rounded-[32px] bg-primary px-6 py-16 text-white sm:px-12 lg:px-20 lg:py-24">
        <div className="bg-blueprint pointer-events-none absolute inset-0 opacity-40 invert" aria-hidden />
        <div className="pointer-events-none absolute top-10 -right-16 hidden w-[420px] flex-col gap-4 md:flex" aria-hidden>
          <span className="h-14 rounded-[18px] bg-white/25" />
          <span className="-ml-10 h-14 rounded-[18px] bg-white/15" />
          <span className="-ml-20 h-14 rounded-[18px] bg-white/[0.08]" />
        </div>
        <div className="relative max-w-2xl">
          {section.eyebrow && <Eyebrow tone="dark">{section.eyebrow}</Eyebrow>}
          <h2 className="mt-4 text-headline-lg font-extrabold text-balance">{section.title}</h2>
          {section.subtitle && <p className="mt-5 text-body-lg text-white/80">{section.subtitle}</p>}
          <div className="mt-9 flex flex-wrap gap-3">
            {section.ctaLabel && (
              <ButtonLink href={startHref} variant="light" size="lg">
                {section.ctaLabel}
              </ButtonLink>
            )}
            {section.secondaryCtaLabel && secondaryHref && (
              <ButtonLink href={secondaryHref} variant="ghost-light" size="lg" arrow={false}>
                {section.secondaryCtaLabel}
              </ButtonLink>
            )}
          </div>
          <ul className="mt-12 flex flex-wrap gap-2.5 border-t border-white/20 pt-8">
            {channels.map((ch) => (
              <li key={ch.href}>
                <a
                  href={ch.href}
                  {...(/^https?:/.test(ch.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="inline-flex h-11 items-center gap-2.5 rounded-full bg-white/10 px-4 text-[14px] font-semibold transition-colors hover:bg-white hover:text-primary-strong"
                >
                  {ch.icon}
                  {ch.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </section>
  )
}

/** Shared header for inner pages (About, Services, …). */
export function PageHero({ section, children }: { section?: Section; children?: React.ReactNode }) {
  if (!section) return null
  return (
    <section className="relative overflow-hidden pt-32 pb-14 lg:pt-36 lg:pb-16">
      <div className="bg-blueprint pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_left,black_15%,transparent_65%)]" aria-hidden />
      <div className="pointer-events-none absolute -top-48 -left-32 size-[520px] rounded-full bg-primary-container-pale blur-3xl" aria-hidden />
      <Container className="relative">
        <Reveal>{section.eyebrow && <Eyebrow>{section.eyebrow}</Eyebrow>}</Reveal>
        <Reveal delay={0.08}>
          <h1 className="mt-5 max-w-4xl text-[clamp(2.1rem,4vw,3.5rem)] leading-[1.08] font-extrabold tracking-[-0.03em] text-balance text-ink">{section.title}</h1>
        </Reveal>
        {section.subtitle && (
          <Reveal delay={0.16}>
            <p className="mt-5 max-w-2xl text-[clamp(1rem,1.25vw,1.15rem)] leading-relaxed text-ink-variant">{section.subtitle}</p>
          </Reveal>
        )}
        {children}
      </Container>
    </section>
  )
}
