import { ArrowLeft, Clock } from "lucide-react"
import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { PostCard } from "@/components/cards"
import { Reveal } from "@/components/motion/reveal"
import { JsonLd } from "@/components/seo/json-ld"
import { AppImage } from "@/components/ui/app-image"
import { DetailSkeleton } from "@/components/ui/detail-skeleton"
import { ButtonLink } from "@/components/ui/button-link"
import { Markdown } from "@/components/ui/markdown"
import { Container, SectionHeading } from "@/components/ui/section-heading"
import { getPost, getSite, getSlugs } from "@/lib/api"
import { getDictionary } from "@/lib/i18n"
import { localeHref, startProjectHref } from "@/lib/links"
import { localeFrom } from "@/lib/page"
import { absoluteUrl, breadcrumbJsonLd, pageMetadata } from "@/lib/seo"
import { formatDate, readingMinutes } from "@/lib/utils"

export async function generateStaticParams() {
  const slugs = await getSlugs("posts")
  return (slugs.length ? slugs : ["__placeholder__"]).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: PageProps<"/[lang]/blog/[slug]">): Promise<Metadata> {
  const lang = await localeFrom(params)
  const { slug } = await params
  const [site, data] = await Promise.all([getSite(lang), getPost(lang, slug)])
  if (!data) return {}
  const { post } = data
  return pageMetadata({
    site,
    locale: lang,
    path: `/blog/${slug}`,
    title: post.seoTitle || `${post.title} | ${site.settings.siteName}`,
    description: post.seoDescription || post.excerpt,
    image: post.cover,
    type: "article",
    publishedTime: post.publishedAt,
  })
}

/** Unknown slugs render on demand; the skeleton keeps navigation instant meanwhile. */
export default function Page({ params }: PageProps<"/[lang]/blog/[slug]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <PostContent params={params} />
    </Suspense>
  )
}

async function PostContent({ params }: Pick<PageProps<"/[lang]/blog/[slug]">, "params">) {
  const lang = await localeFrom(params)
  const { slug } = await params
  const [site, data] = await Promise.all([getSite(lang), getPost(lang, slug)])
  if (!data) notFound()
  const { post, related } = data
  const dict = getDictionary(lang)
  const blogLabel = site.navigation.find((n) => n.key === "blog")?.navLabel ?? "Blog"
  const url = absoluteUrl(localeHref(lang, `/blog/${slug}`))

  return (
    <>
      <article>
        <header className="relative overflow-hidden pt-32 pb-12 lg:pt-40">
          <div className="bg-blueprint pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_15%,transparent_60%)]" aria-hidden />
          <Container className="relative max-w-[880px]">
            <Reveal>
              <Link href={localeHref(lang, "/blog")} className="inline-flex items-center gap-2 text-[14px] font-semibold text-ink-variant transition-colors hover:text-primary">
                <ArrowLeft className="size-4" /> {dict.cta.backToBlog}
              </Link>
            </Reveal>
            <Reveal delay={0.05} className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-[14px] text-ink-muted">
              <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, lang)}</time>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-4" /> {readingMinutes(post.content, lang)} {dict.blog.minRead}
              </span>
              {post.tags?.map((t) => (
                <span key={t} className="rounded-full bg-primary-container-pale px-2.5 py-0.5 font-semibold text-on-primary-container">
                  #{t}
                </span>
              ))}
            </Reveal>
            <Reveal delay={0.1}>
              <h1 className="mt-6 text-[clamp(1.9rem,3.6vw,3rem)] leading-[1.08] font-extrabold tracking-[-0.03em] text-balance">{post.title}</h1>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="mt-6 text-[clamp(1.1rem,1.5vw,1.3rem)] leading-relaxed text-ink-variant">{post.excerpt}</p>
            </Reveal>
            {post.author && (
              <Reveal delay={0.2}>
                <p className="mt-8 text-[14px] text-ink-muted">
                  {dict.blog.by} <span className="font-semibold text-ink">{post.author.name}</span>
                </p>
              </Reveal>
            )}
          </Container>
        </header>

        {post.cover && (
          <Container className="max-w-[1080px]">
            <Reveal className="relative aspect-[16/9] overflow-hidden rounded-[28px] bg-surface-container">
              <AppImage media={post.cover} alt={post.title} fill priority sizes="1080px" className="object-cover" />
            </Reveal>
          </Container>
        )}

        <Container className="max-w-[760px] py-16 lg:py-20">
          <Markdown>{post.content}</Markdown>
          <div className="mt-16 flex flex-col items-start gap-5 rounded-[24px] bg-primary-container-pale p-7 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-title-md font-bold text-on-primary-container">{site.settings.tagline}</p>
            <ButtonLink href={startProjectHref(lang, site.contact)}>{dict.cta.startProject}</ButtonLink>
          </div>
        </Container>
      </article>

      {related.length > 0 && (
        <section className="bg-surface-dim py-20 lg:py-24">
          <Container>
            <SectionHeading title={dict.blog.latest} />
            <ul className="mt-12 grid gap-x-8 gap-y-12 md:grid-cols-3">
              {related.map((p, i) => (
                <Reveal as="li" key={p.id} delay={i * 0.08}>
                  <PostCard post={p} locale={lang} />
                </Reveal>
              ))}
            </ul>
          </Container>
        </section>
      )}

      <JsonLd
        data={[
          breadcrumbJsonLd(lang, [
            { name: dict.nav.home, path: "/" },
            { name: blogLabel, path: "/blog" },
            { name: post.title, path: `/blog/${slug}` },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.title,
            description: post.excerpt,
            datePublished: post.publishedAt,
            dateModified: post.updatedAt,
            inLanguage: lang,
            mainEntityOfPage: url,
            url,
            ...(post.cover ? { image: [post.cover.url] } : {}),
            ...(post.author ? { author: { "@type": "Person", name: post.author.name } } : {}),
            publisher: { "@id": `${absoluteUrl("")}/#organization` },
            keywords: post.tags?.join(", "),
          },
        ]}
      />
    </>
  )
}
