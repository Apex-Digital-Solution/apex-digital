import type { Metadata } from "next"
import { ServiceCard } from "@/components/cards"
import { Reveal } from "@/components/motion/reveal"
import { CtaBand, PageHero } from "@/components/sections/blocks"
import { JsonLd } from "@/components/seo/json-ld"
import { Container } from "@/components/ui/section-heading"
import { getServices, getSite } from "@/lib/api"
import { getDictionary } from "@/lib/i18n"
import { localeHref, resolveHref, startProjectHref } from "@/lib/links"
import { localeFrom } from "@/lib/page"
import { absoluteUrl, breadcrumbJsonLd, pageMetadata } from "@/lib/seo"

export async function generateMetadata({ params }: PageProps<"/[lang]/services">): Promise<Metadata> {
  const lang = await localeFrom(params)
  const [site, { page }] = await Promise.all([getSite(lang), getServices(lang)])
  return pageMetadata({ site, locale: lang, path: "/services", title: page.seoTitle, description: page.seoDescription, image: page.ogImage })
}

export default async function ServicesPage({ params }: PageProps<"/[lang]/services">) {
  const lang = await localeFrom(params)
  const [site, data] = await Promise.all([getSite(lang), getServices(lang)])
  const dict = getDictionary(lang)
  const s = data.page.sections

  return (
    <>
      <PageHero section={s.hero} />
      <section className="pb-20 lg:pb-28">
        <Container>
          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {data.services.map((svc, i) => (
              <Reveal as="li" key={svc.id} delay={(i % 3) * 0.08}>
                <ServiceCard service={svc} locale={lang} cta={dict.cta.learnMore} />
              </Reveal>
            ))}
          </ul>
        </Container>
      </section>
      <CtaBand
        section={s.cta}
        site={site}
        startHref={startProjectHref(lang, site.contact)}
        secondaryHref={resolveHref(lang, s.cta?.secondaryCtaUrl, site.contact)}
        labels={dict.contact}
      />
      <JsonLd
        data={[
          breadcrumbJsonLd(lang, [
            { name: dict.nav.home, path: "/" },
            { name: data.page.navLabel, path: "/services" },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            itemListElement: data.services.map((svc, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: svc.title,
              url: absoluteUrl(localeHref(lang, `/services/${svc.slug}`)),
            })),
          },
        ]}
      />
    </>
  )
}
