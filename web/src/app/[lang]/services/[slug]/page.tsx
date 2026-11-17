import { ArrowLeft, ArrowUpRight, Check } from "lucide-react"
import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ProjectCard } from "@/components/cards"
import { Reveal } from "@/components/motion/reveal"
import { JsonLd } from "@/components/seo/json-ld"
import { AppImage } from "@/components/ui/app-image"
import { DetailSkeleton } from "@/components/ui/detail-skeleton"
import { ButtonLink } from "@/components/ui/button-link"
import { Icon } from "@/components/ui/icon"
import { Markdown } from "@/components/ui/markdown"
import { Container, SectionHeading } from "@/components/ui/section-heading"
import { getService, getSite, getSlugs } from "@/lib/api"
import { getDictionary } from "@/lib/i18n"
import { localeHref, startProjectHref } from "@/lib/links"
import { localeFrom } from "@/lib/page"
import { absoluteUrl, breadcrumbJsonLd, pageMetadata } from "@/lib/seo"

export async function generateStaticParams() {
  const slugs = await getSlugs("services")
  // Cache Components needs at least one value; unknown slugs render on demand.
  return (slugs.length ? slugs : ["__placeholder__"]).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: PageProps<"/[lang]/services/[slug]">): Promise<Metadata> {
  const lang = await localeFrom(params)
  const { slug } = await params
  const [site, data] = await Promise.all([getSite(lang), getService(lang, slug)])
  if (!data) return {}
  const { service } = data
  return pageMetadata({
    site,
    locale: lang,
    path: `/services/${slug}`,
    title: service.seoTitle || `${service.title} | ${site.settings.siteName}`,
    description: service.seoDescription || service.summary,
    image: service.image,
  })
}

/** Unknown slugs render on demand; the skeleton keeps navigation instant meanwhile. */
export default function Page({ params }: PageProps<"/[lang]/services/[slug]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <ServiceContent params={params} />
    </Suspense>
  )
}

async function ServiceContent({ params }: Pick<PageProps<"/[lang]/services/[slug]">, "params">) {
  const lang = await localeFrom(params)
  const { slug } = await params
  const [site, data] = await Promise.all([getSite(lang), getService(lang, slug)])
  if (!data) notFound()
  const { service, projects, otherServices } = data
  const dict = getDictionary(lang)
  const start = startProjectHref(lang, site.contact)
  const servicesLabel = site.navigation.find((n) => n.key === "services")?.navLabel ?? dict.footer.services

  return (
    <>
      <section className="relative overflow-hidden pt-32 pb-14 lg:pt-40 lg:pb-20">
        <div className="bg-blueprint pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_right,black_15%,transparent_65%)]" aria-hidden />
        <Container className="relative">
          <Reveal>
            <Link href={localeHref(lang, "/services")} className="inline-flex items-center gap-2 text-[14px] font-semibold text-ink-variant transition-colors hover:text-primary">
              <ArrowLeft className="size-4" /> {dict.cta.backToServices}
            </Link>
          </Reveal>
          <div className="mt-10 grid items-end gap-10 lg:grid-cols-[1.3fr_0.7fr]">
            <div>
              <Reveal delay={0.05}>
                <span className="grid size-16 place-items-center rounded-[20px] bg-primary text-white shadow-[0_16px_30px_-14px_rgb(0_102_204/0.7)]">
                  <Icon icon={service.icon} className="size-7" />
                </span>
              </Reveal>
              <Reveal delay={0.1}>
                <h1 className="mt-8 text-[clamp(2.1rem,4vw,3.5rem)] leading-[1.08] font-extrabold tracking-[-0.03em] text-balance">{service.title}</h1>
              </Reveal>
              <Reveal delay={0.18}>
                <p className="mt-6 max-w-2xl text-[clamp(1.05rem,1.4vw,1.25rem)] leading-relaxed text-ink-variant">{service.summary}</p>
              </Reveal>
            </div>
            <Reveal delay={0.25} className="flex flex-wrap gap-3 lg:justify-end">
              <ButtonLink href={start} size="lg">
                {dict.cta.startProject}
              </ButtonLink>
            </Reveal>
          </div>
        </Container>
      </section>

      {service.image && (
        <Container>
          <Reveal className="relative aspect-[21/9] overflow-hidden rounded-[28px] bg-surface-container">
            <AppImage media={service.image} alt={service.title} fill priority sizes="1240px" className="object-cover" />
          </Reveal>
        </Container>
      )}

      <section className="py-16 lg:py-24">
        <Container className="grid gap-12 lg:grid-cols-[1.25fr_0.75fr] lg:gap-20">
          <Reveal>
            <Markdown>{service.description}</Markdown>
          </Reveal>
          {service.features && service.features.length > 0 && (
            <aside className="lg:sticky lg:top-32 lg:self-start">
              <Reveal delay={0.1} className="rounded-[28px] border border-hairline bg-surface-dim p-7 sm:p-8">
                <h2 className="text-title-lg font-bold">{dict.services.whatYouGet}</h2>
                <ul className="mt-6 space-y-4">
                  {service.features.map((f) => (
                    <li key={f} className="flex items-start gap-3 text-[15px] font-medium text-ink">
                      <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-primary text-white">
                        <Check className="size-3.5" strokeWidth={3} />
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
                <ButtonLink href={start} className="mt-8 w-full">
                  {dict.cta.startProject}
                </ButtonLink>
              </Reveal>
            </aside>
          )}
        </Container>
      </section>

      {projects.length > 0 && (
        <section className="bg-surface-dim py-20 lg:py-28">
          <Container>
            <SectionHeading
              title={dict.services.related}
              action={
                <ButtonLink href={localeHref(lang, "/projects")} variant="outline">
                  {dict.cta.allProjects}
                </ButtonLink>
              }
            />
            <ul className="mt-12 grid gap-x-8 gap-y-14 md:grid-cols-2">
              {projects.map((p, i) => (
                <Reveal as="li" key={p.id} delay={(i % 2) * 0.1}>
                  <ProjectCard project={p} labels={{ visit: dict.cta.viewProject }} />
                </Reveal>
              ))}
            </ul>
          </Container>
        </section>
      )}

      {otherServices.length > 0 && (
        <section className="py-20 lg:py-28">
          <Container>
            <SectionHeading title={dict.services.other} />
            <ul className="mt-10 divide-y divide-hairline border-y border-hairline">
              {otherServices.map((o) => (
                <li key={o.slug}>
                  <Link href={localeHref(lang, `/services/${o.slug}`)} className="group flex items-center gap-5 py-6 transition-colors hover:text-primary">
                    <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary-container-pale text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                      <Icon icon={o.icon} className="size-5" />
                    </span>
                    <span className="flex-1">
                      <span className="block text-title-lg font-bold">{o.title}</span>
                      <span className="mt-1 hidden text-body-md text-ink-variant sm:block">{o.summary}</span>
                    </span>
                    <ArrowUpRight className="size-6 shrink-0 text-ink-muted transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-primary" />
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      <JsonLd
        data={[
          breadcrumbJsonLd(lang, [
            { name: dict.nav.home, path: "/" },
            { name: servicesLabel, path: "/services" },
            { name: service.title, path: `/services/${slug}` },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: service.title,
            description: service.summary,
            url: absoluteUrl(localeHref(lang, `/services/${slug}`)),
            provider: { "@id": `${absoluteUrl("")}/#organization` },
            areaServed: { "@type": "Country", name: "Myanmar" },
          },
        ]}
      />
    </>
  )
}
