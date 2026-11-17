import type { Metadata } from "next"
import { ProjectCard } from "@/components/cards"
import { Reveal } from "@/components/motion/reveal"
import { CtaBand, PageHero } from "@/components/sections/blocks"
import { FilterGrid } from "@/components/sections/filter-grid"
import { JsonLd } from "@/components/seo/json-ld"
import { AppImage } from "@/components/ui/app-image"
import { Container, SectionHeading } from "@/components/ui/section-heading"
import { getProjects, getSite } from "@/lib/api"
import { getDictionary } from "@/lib/i18n"
import { resolveHref, startProjectHref } from "@/lib/links"
import { localeFrom } from "@/lib/page"
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo"

export async function generateMetadata({ params }: PageProps<"/[lang]/projects">): Promise<Metadata> {
  const lang = await localeFrom(params)
  const [site, { page }] = await Promise.all([getSite(lang), getProjects(lang)])
  return pageMetadata({ site, locale: lang, path: "/projects", title: page.seoTitle, description: page.seoDescription, image: page.ogImage })
}

export default async function ProjectsPage({ params }: PageProps<"/[lang]/projects">) {
  const lang = await localeFrom(params)
  const [site, data] = await Promise.all([getSite(lang), getProjects(lang)])
  const dict = getDictionary(lang)
  const s = data.page.sections

  return (
    <>
      <PageHero section={s.hero} />

      <section className="pb-20 lg:pb-28">
        <Container>
          <FilterGrid
            allLabel={dict.projects.all}
            emptyLabel={dict.projects.empty}
            filters={data.filters.map((f) => ({ key: f.slug, label: f.title }))}
            className="grid gap-x-8 gap-y-14 md:grid-cols-2"
            items={data.projects.map((p, i) => ({
              key: p.id,
              groups: p.service ? [p.service.slug] : [],
              node: <ProjectCard project={p} priority={i < 2} labels={{ visit: dict.cta.viewProject }} />,
            }))}
          />
        </Container>
      </section>

      {s.clients && data.clients.length > 0 && (
        <section className="border-t border-hairline bg-surface-dim py-20 lg:py-28">
          <Container>
            <SectionHeading eyebrow={s.clients.eyebrow} title={s.clients.title} subtitle={s.clients.subtitle} />
            <ul className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {data.clients.map((c, i) => {
                const logo = c.logo ? (
                  <AppImage media={c.logo} alt={c.name} className="max-h-14 w-auto opacity-80 grayscale transition duration-500 group-hover:opacity-100 group-hover:grayscale-0" />
                ) : (
                  <span className="text-lg font-bold">{c.name}</span>
                )
                const body = (
                  <>
                    <span className="flex h-20 items-center justify-center">{logo}</span>
                    {c.industry && <span className="mt-3 block text-center text-[13px] font-semibold text-ink-muted">{c.industry}</span>}
                  </>
                )
                return (
                  <Reveal as="li" key={c.id} delay={(i % 4) * 0.06}>
                    {c.websiteUrl ? (
                      <a
                        href={c.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group block rounded-[22px] border border-hairline bg-surface p-6 transition-all duration-500 hover:-translate-y-1 hover:border-primary-container-strong"
                      >
                        {body}
                      </a>
                    ) : (
                      <div className="group rounded-[22px] border border-hairline bg-surface p-6">{body}</div>
                    )}
                  </Reveal>
                )
              })}
            </ul>
          </Container>
        </section>
      )}

      <div className="pt-20 lg:pt-28">
        <CtaBand
          section={s.cta}
          site={site}
          startHref={startProjectHref(lang, site.contact)}
          secondaryHref={resolveHref(lang, s.cta?.secondaryCtaUrl, site.contact)}
          labels={dict.contact}
        />
      </div>
      <JsonLd
        data={breadcrumbJsonLd(lang, [
          { name: dict.nav.home, path: "/" },
          { name: data.page.navLabel, path: "/projects" },
        ])}
      />
    </>
  )
}
