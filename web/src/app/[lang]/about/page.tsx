import type { Metadata } from "next"
import { Reveal } from "@/components/motion/reveal"
import { ClientMarquee, CtaBand, PageHero, StatsBand } from "@/components/sections/blocks"
import { JsonLd } from "@/components/seo/json-ld"
import { AppImage } from "@/components/ui/app-image"
import { LinkedInIcon } from "@/components/ui/brand-icons"
import { Icon } from "@/components/ui/icon"
import { Markdown } from "@/components/ui/markdown"
import { Container, SectionHeading } from "@/components/ui/section-heading"
import { getAbout, getSite } from "@/lib/api"
import { getDictionary } from "@/lib/i18n"
import { resolveHref, startProjectHref } from "@/lib/links"
import { localeFrom } from "@/lib/page"
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo"
import { initialsOf } from "@/lib/utils"

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const lang = await localeFrom(params)
  const [site, { page }] = await Promise.all([getSite(lang), getAbout(lang)])
  return pageMetadata({ site, locale: lang, path: "/about", title: page.seoTitle, description: page.seoDescription, image: page.ogImage })
}

export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const lang = await localeFrom(params)
  const [site, about] = await Promise.all([getSite(lang), getAbout(lang)])
  const dict = getDictionary(lang)
  const s = about.page.sections
  const start = startProjectHref(lang, site.contact)

  return (
    <>
      <PageHero section={s.hero} />

      {/* Story */}
      {s.story && (
        <section className="border-t border-hairline py-20 lg:py-28">
          <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
            <SectionHeading eyebrow={s.story.eyebrow} title={s.story.title} className="lg:sticky lg:top-32 lg:self-start" />
            <Reveal delay={0.1}>
              <Markdown className="[&>p:first-child]:text-[clamp(1.2rem,1.8vw,1.45rem)] [&>p:first-child]:leading-relaxed [&>p:first-child]:font-semibold [&>p:first-child]:text-ink">
                {s.story.body}
              </Markdown>
            </Reveal>
          </Container>
        </section>
      )}

      {/* Mission & vision */}
      {(s.mission || s.vision) && (
        <section className="pb-20 lg:pb-28">
          <Container className="grid gap-5 md:grid-cols-2">
            {[s.mission, s.vision].filter(Boolean).map((block, i) => (
              <Reveal
                key={block!.key}
                delay={i * 0.1}
                className={
                  i === 0
                    ? "relative overflow-hidden rounded-[28px] bg-primary p-8 text-white sm:p-12"
                    : "relative overflow-hidden rounded-[28px] border border-hairline bg-surface-dim p-8 sm:p-12"
                }
              >
                <span className={i === 0 ? "text-label font-bold tracking-[0.14em] text-primary-container uppercase" : "text-label font-bold tracking-[0.14em] text-primary uppercase"}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h2 className="mt-6 text-headline-md font-extrabold">{block!.title}</h2>
                <p className={i === 0 ? "mt-4 text-[clamp(1.1rem,1.6vw,1.35rem)] leading-relaxed text-white/85" : "mt-4 text-[clamp(1.1rem,1.6vw,1.35rem)] leading-relaxed text-ink-variant"}>
                  {block!.body}
                </p>
              </Reveal>
            ))}
          </Container>
        </section>
      )}

      {/* Values */}
      {s.values?.items && s.values.items.length > 0 && (
        <section className="bg-surface-dim py-20 lg:py-28">
          <Container>
            <SectionHeading eyebrow={s.values.eyebrow} title={s.values.title} subtitle={s.values.subtitle} />
            <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {s.values.items.map((v, i) => (
                <Reveal as="li" key={v.title} delay={i * 0.08} className="rounded-[24px] border border-hairline bg-surface p-7">
                  <span className="grid size-12 place-items-center rounded-2xl bg-primary-container-pale text-primary">
                    <Icon icon={v.icon} className="size-6" />
                  </span>
                  <h3 className="mt-6 text-title-lg font-bold">{v.title}</h3>
                  <p className="mt-2 text-body-md text-ink-variant">{v.description}</p>
                </Reveal>
              ))}
            </ul>
          </Container>
        </section>
      )}

      <StatsBand stats={about.stats} locale={lang} />

      {/* Team */}
      {s.team && about.team.length > 0 && (
        <section className="border-t border-hairline py-20 lg:py-28">
          <Container>
            <SectionHeading eyebrow={s.team.eyebrow} title={s.team.title} subtitle={s.team.subtitle} />
            <ul className="mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {about.team.map((m, i) => (
                <Reveal as="li" key={m.id} delay={(i % 4) * 0.08} className="group">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[24px] bg-surface-container">
                    {m.photo ? (
                      <AppImage media={m.photo} alt={m.name} fill sizes="(min-width: 1024px) 300px, 50vw" className="object-cover transition-transform duration-[1.2s] ease-apex group-hover:scale-[1.04]" />
                    ) : (
                      <span className="grid size-full place-items-center text-5xl font-extrabold text-primary-container-strong">{initialsOf(m.name)}</span>
                    )}
                    {m.bio && (
                      <div className="absolute inset-x-3 bottom-3 translate-y-3 rounded-2xl bg-surface/95 p-4 text-[13px] leading-relaxed text-ink-variant opacity-0 backdrop-blur transition-all duration-500 ease-apex group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100">
                        {m.bio}
                      </div>
                    )}
                  </div>
                  <div className="mt-5 flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-title-md font-bold">{m.name}</h3>
                      <p className="text-[14px] text-ink-variant">{m.position}</p>
                    </div>
                    {m.linkedinUrl && (
                      <a
                        href={m.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${m.name} — ${dict.team.linkedin}`}
                        className="grid size-9 shrink-0 place-items-center rounded-full border border-hairline text-ink-variant transition-colors hover:border-primary hover:bg-primary hover:text-white"
                      >
                        <LinkedInIcon className="size-4" />
                      </a>
                    )}
                  </div>
                </Reveal>
              ))}
            </ul>
          </Container>
        </section>
      )}

      <ClientMarquee clients={about.clients} label={s.clients?.title} />

      <div className="pt-20 lg:pt-28">
        <CtaBand section={s.cta} site={site} startHref={start} secondaryHref={resolveHref(lang, s.cta?.secondaryCtaUrl, site.contact)} labels={dict.contact} />
      </div>
      <JsonLd
        data={breadcrumbJsonLd(lang, [
          { name: dict.nav.home, path: "/" },
          { name: about.page.navLabel, path: "/about" },
        ])}
      />
    </>
  )
}

