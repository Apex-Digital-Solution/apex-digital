import type { Metadata } from "next"
import { PostCard } from "@/components/cards"
import { PageHero } from "@/components/sections/blocks"
import { FilterGrid } from "@/components/sections/filter-grid"
import { JsonLd } from "@/components/seo/json-ld"
import { Container } from "@/components/ui/section-heading"
import { getBlog, getSite } from "@/lib/api"
import { getDictionary } from "@/lib/i18n"
import { localeHref } from "@/lib/links"
import { localeFrom } from "@/lib/page"
import { absoluteUrl, breadcrumbJsonLd, pageMetadata } from "@/lib/seo"

export async function generateMetadata({ params }: PageProps<"/[lang]/blog">): Promise<Metadata> {
  const lang = await localeFrom(params)
  const [site, { page }] = await Promise.all([getSite(lang), getBlog(lang)])
  return pageMetadata({ site, locale: lang, path: "/blog", title: page.seoTitle, description: page.seoDescription, image: page.ogImage })
}

export default async function BlogPage({ params }: PageProps<"/[lang]/blog">) {
  const lang = await localeFrom(params)
  const [site, data] = await Promise.all([getSite(lang), getBlog(lang)])
  const dict = getDictionary(lang)

  return (
    <>
      <PageHero section={data.page.sections.hero} />
      <section className="pb-24 lg:pb-32">
        <Container>
          <FilterGrid
            allLabel={dict.blog.allTopics}
            emptyLabel={dict.blog.empty}
            filters={data.tags.map((t) => ({ key: t, label: `#${t}` }))}
            className="grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3"
            items={data.posts.map((post) => ({ key: post.id, groups: post.tags ?? [], node: <PostCard post={post} locale={lang} /> }))}
          />
        </Container>
      </section>
      <JsonLd
        data={[
          breadcrumbJsonLd(lang, [
            { name: dict.nav.home, path: "/" },
            { name: data.page.navLabel, path: "/blog" },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "Blog",
            name: `${site.settings.siteName} — ${data.page.navLabel}`,
            url: absoluteUrl(localeHref(lang, "/blog")),
            blogPost: data.posts.map((p) => ({
              "@type": "BlogPosting",
              headline: p.title,
              url: absoluteUrl(localeHref(lang, `/blog/${p.slug}`)),
              datePublished: p.publishedAt,
            })),
          },
        ]}
      />
    </>
  )
}
