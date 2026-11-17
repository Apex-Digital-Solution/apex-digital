import type { Metadata } from "next"
import { Reveal } from "@/components/motion/reveal"
import { ApproachTimeline } from "@/components/sections/approach-timeline"
import { CtaBand, FaqList, PageHero } from "@/components/sections/blocks"
import { JsonLd } from "@/components/seo/json-ld"
import { Icon } from "@/components/ui/icon"
import { Container, SectionHeading } from "@/components/ui/section-heading"
import { getApproach, getSite } from "@/lib/api"
import { getDictionary } from "@/lib/i18n"
import { resolveHref, startProjectHref } from "@/lib/links"
import { localeFrom } from "@/lib/page"
import { breadcrumbJsonLd, faqJsonLd, pageMetadata } from "@/lib/seo"

export async function generateMetadata({ params }: PageProps<"/[lang]/approach">): Promise<Metadata> {
  const lang = await localeFrom(params)
  const [site, { page }] = await Promise.all([getSite(lang), getApproach(lang)])
  return pageMetadata({ site, locale: lang, path: "/approach", title: page.seoTitle, description: page.seoDescription, image: page.ogImage })
}

export default async function ApproachPage({ params }: PageProps<"/[lang]/approach">) {
  const lang = await localeFrom(params)
  const [site, data] = await Promise.all([getSite(lang), getApproach(lang)])
  const dict = getDictionary(lang)
  const s = data.page.sections

  return (
    <>
      <PageHero section={s.hero}>
        {data.steps.length > 0 && (
          <Reveal delay={0.25}>
            <ol className="mt-12 flex flex-wrap gap-2">
              {data.steps.map((st, i) => (
                <li key={st.id} className="inline-flex h-10 items-center gap-2 rounded-full border border-hairline bg-surface pr-4 pl-1.5 text-[14px] font-semibold">
                  <span className="grid size-7 place-items-center rounded-full bg-primary-container-pale text-[12px] font-bold text-primary">{i + 1}</span>
                  {st.title}
                </li>
              ))}
            </ol>
          </Reveal>
        )}
      </PageHero>

      <section className="border-t border-hairline py-20 lg:py-28">
        <Container className="max-w-[900px]">
          <ApproachTimeline
            steps={data.steps.map((st) => ({ ...st, icon: <Icon icon={st.icon} className="size-6" /> }))}
            labels={{ step: dict.approach.step, deliverables: dict.approach.deliverables }}
          />
        </Container>
      </section>

      {s.principles?.items && s.principles.items.length > 0 && (
        <section className="bg-navy py-20 text-white lg:py-28">
          <Container>
            <SectionHeading eyebrow={s.principles.eyebrow} title={s.principles.title} subtitle={s.principles.subtitle} tone="dark" />
            <ul className="mt-14 grid gap-px overflow-hidden rounded-[28px] bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
              {s.principles.items.map((p, i) => (
                <Reveal as="li" key={p.title} delay={i * 0.08} className="bg-navy p-8">
                  <span className="grid size-12 place-items-center rounded-2xl bg-white/10 text-primary-container-strong">
                    <Icon icon={p.icon} className="size-6" />
                  </span>
                  <h3 className="mt-6 text-title-lg font-bold text-white">{p.title}</h3>
                  <p className="mt-2 text-body-md text-white/65">{p.description}</p>
                </Reveal>
              ))}
            </ul>
          </Container>
        </section>
      )}

      {s.faq && data.faqs.length > 0 && (
        <section className="py-20 lg:py-28">
          <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
            <div className="lg:sticky lg:top-32 lg:self-start">
              <SectionHeading eyebrow={s.faq.eyebrow} title={s.faq.title} subtitle={s.faq.subtitle} />
            </div>
            <FaqList faqs={data.faqs} />
          </Container>
          <JsonLd data={faqJsonLd(data.faqs)} />
        </section>
      )}

      <CtaBand
        section={s.cta}
        site={site}
        startHref={startProjectHref(lang, site.contact)}
        secondaryHref={resolveHref(lang, s.cta?.secondaryCtaUrl, site.contact)}
        labels={dict.contact}
      />
      <JsonLd
        data={breadcrumbJsonLd(lang, [
          { name: dict.nav.home, path: "/" },
          { name: data.page.navLabel, path: "/approach" },
        ])}
      />
    </>
  )
}
