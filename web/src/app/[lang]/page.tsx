import type { Metadata } from "next"
import { PostCard, ProjectCard, ServiceCard } from "@/components/cards"
import { Reveal } from "@/components/motion/reveal"
import { ApproachTimeline } from "@/components/sections/approach-timeline"
import { ClientMarquee, CtaBand, FaqList, StatsBand } from "@/components/sections/blocks"
import { Hero } from "@/components/sections/hero"
import { TestimonialSlider } from "@/components/sections/testimonials"
import { JsonLd } from "@/components/seo/json-ld"
import { AppImage } from "@/components/ui/app-image"
import { ButtonLink } from "@/components/ui/button-link"
import { Icon } from "@/components/ui/icon"
import { Container, SectionHeading } from "@/components/ui/section-heading"
import { getHome, getSite } from "@/lib/api"
import { getDictionary } from "@/lib/i18n"
import { localeFrom } from "@/lib/page"
import { resolveHref, startProjectHref } from "@/lib/links"
import { faqJsonLd, pageMetadata } from "@/lib/seo"
import { cn, initialsOf } from "@/lib/utils"

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const lang = await localeFrom(params)
  const [site, home] = await Promise.all([getSite(lang), getHome(lang)])
  return pageMetadata({ site, locale: lang, path: "/", title: home.page.seoTitle, description: home.page.seoDescription, image: home.page.ogImage })
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const lang = await localeFrom(params)
  const [site, home] = await Promise.all([getSite(lang), getHome(lang)])
  const dict = getDictionary(lang)
  const s = home.page.sections
  const start = startProjectHref(lang, site.contact)
  const href = (url?: string | null) => resolveHref(lang, url, site.contact)

  return (
    <>
      {s.hero && <Hero section={s.hero} projects={home.projects} stat={home.stats[0]} startHref={start} secondaryHref={href(s.hero.secondaryCtaUrl)} />}

      <ClientMarquee clients={home.clients} label={s.clients?.title} />

      {/* Services */}
      {s.services && home.services.length > 0 && (
        <section className="py-20 lg:py-28">
          <Container>
            <SectionHeading
              eyebrow={s.services.eyebrow}
              title={s.services.title}
              subtitle={s.services.subtitle}
              action={
                s.services.ctaLabel &&
                href(s.services.ctaUrl) && (
                  <ButtonLink href={href(s.services.ctaUrl)!} variant="outline">
                    {s.services.ctaLabel}
                  </ButtonLink>
                )
              }
            />
            <ul className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {home.services.map((svc, i) => (
                <Reveal as="li" key={svc.id} delay={(i % 3) * 0.08}>
                  <ServiceCard service={svc} locale={lang} cta={dict.cta.learnMore} />
                </Reveal>
              ))}
            </ul>
          </Container>
        </section>
      )}

      <div className="bg-surface-dim">
        <StatsBand stats={home.stats} section={s.stats} locale={lang} />
      </div>

      {/* Approach */}
      {s.approach && home.steps.length > 0 && (
        <section className="py-20 lg:py-28">
          <Container className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
            <div className="lg:sticky lg:top-32 lg:self-start">
              <SectionHeading eyebrow={s.approach.eyebrow} title={s.approach.title} subtitle={s.approach.subtitle} />
              {s.approach.ctaLabel && href(s.approach.ctaUrl) && (
                <Reveal delay={0.15} className="mt-9">
                  <ButtonLink href={href(s.approach.ctaUrl)!} variant="soft">
                    {s.approach.ctaLabel}
                  </ButtonLink>
                </Reveal>
              )}
            </div>
            <ApproachTimeline
              steps={home.steps.map((st) => ({ ...st, icon: <Icon icon={st.icon} className="size-6" /> }))}
              labels={{ step: dict.approach.step, deliverables: dict.approach.deliverables }}
            />
          </Container>
        </section>
      )}

      {/* Featured projects */}
      {s.projects && home.projects.length > 0 && (
        <section className="bg-surface-dim py-20 lg:py-28">
          <Container>
            <SectionHeading
              eyebrow={s.projects.eyebrow}
              title={s.projects.title}
              subtitle={s.projects.subtitle}
              action={
                s.projects.ctaLabel &&
                href(s.projects.ctaUrl) && (
                  <ButtonLink href={href(s.projects.ctaUrl)!} variant="outline">
                    {s.projects.ctaLabel}
                  </ButtonLink>
                )
              }
            />
            <ul className="mt-14 grid gap-x-8 gap-y-14 md:grid-cols-2">
              {home.projects.slice(0, 4).map((p, i) => (
                <Reveal as="li" key={p.id} delay={(i % 2) * 0.1} className={cn(i % 2 === 1 && "md:mt-16")}>
                  <ProjectCard project={p} labels={{ visit: dict.cta.viewProject }} />
                </Reveal>
              ))}
            </ul>
          </Container>
        </section>
      )}

      {/* Testimonials */}
      {s.testimonials && home.testimonials.length > 0 && (
        <section className="py-20 lg:py-28">
          <Container className="grid gap-12 lg:grid-cols-[0.75fr_1.25fr] lg:gap-20">
            <div className="lg:sticky lg:top-32 lg:self-start">
              <SectionHeading eyebrow={s.testimonials.eyebrow} title={s.testimonials.title} subtitle={s.testimonials.subtitle} />
            </div>
            <Reveal delay={0.1}>
              <TestimonialSlider
                labels={dict.testimonials}
                items={home.testimonials.map((t) => ({
                  ...t,
                  avatar: t.avatar ? (
                    <AppImage media={t.avatar} alt={t.authorName} fill sizes="56px" className="object-cover" />
                  ) : (
                    <span className="grid size-full place-items-center bg-primary-container-pale text-[18px] font-bold text-primary" aria-hidden>
                      {initialsOf(t.authorName)}
                    </span>
                  ),
                }))}
              />
            </Reveal>
          </Container>
        </section>
      )}

      {/* FAQ */}
      {s.faq && home.faqs.length > 0 && (
        <section className="border-t border-hairline py-20 lg:py-28">
          <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
            <div className="lg:sticky lg:top-32 lg:self-start">
              <SectionHeading eyebrow={s.faq.eyebrow} title={s.faq.title} subtitle={s.faq.subtitle} />
              <Reveal delay={0.15} className="mt-8">
                <ButtonLink href={start} variant="soft">
                  {dict.cta.startProject}
                </ButtonLink>
              </Reveal>
            </div>
            <FaqList faqs={home.faqs} />
          </Container>
          <JsonLd data={faqJsonLd(home.faqs)} />
        </section>
      )}

      {/* Blog */}
      {s.blog && home.posts.length > 0 && (
        <section className="bg-surface-dim py-20 lg:py-28">
          <Container>
            <SectionHeading
              eyebrow={s.blog.eyebrow}
              title={s.blog.title}
              subtitle={s.blog.subtitle}
              action={
                s.blog.ctaLabel &&
                href(s.blog.ctaUrl) && (
                  <ButtonLink href={href(s.blog.ctaUrl)!} variant="outline">
                    {s.blog.ctaLabel}
                  </ButtonLink>
                )
              }
            />
            <ul className="mt-14 grid gap-10 md:grid-cols-3">
              {home.posts.map((post, i) => (
                <Reveal as="li" key={post.id} delay={i * 0.08}>
                  <PostCard post={post} locale={lang} />
                </Reveal>
              ))}
            </ul>
          </Container>
        </section>
      )}

      <div className="pt-20 lg:pt-28">
        <CtaBand section={s.cta} site={site} startHref={start} secondaryHref={href(s.cta?.secondaryCtaUrl)} labels={dict.contact} />
      </div>
    </>
  )
}
