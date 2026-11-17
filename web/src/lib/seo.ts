import type { Metadata } from "next"
import { SITE_URL } from "./config"
import { LOCALES, LOCALE_META, type Locale } from "./i18n"
import type { Media, Site } from "./types"

export const absoluteUrl = (path: string) => `${SITE_URL}${path}`

/** Canonical + hreflang alternates for a path shared by every locale (e.g. `/about`). */
export function alternates(locale: Locale, path: string): Metadata["alternates"] {
  const suffix = path === "/" ? "" : path
  return {
    canonical: `/${locale}${suffix}`,
    languages: {
      ...Object.fromEntries(LOCALES.map((l) => [LOCALE_META[l].htmlLang, `/${l}${suffix}`])),
      "x-default": `/en${suffix}`,
    },
  }
}

/** Page-level metadata: absolute title (the CMS title already includes the brand), OG and Twitter cards. */
export function pageMetadata({
  site,
  locale,
  path,
  title,
  description,
  image,
  type = "website",
  publishedTime,
}: {
  site: Site
  locale: Locale
  path: string
  title: string
  description: string
  image?: Media | null
  type?: "website" | "article"
  publishedTime?: string
}): Metadata {
  const og = image ?? site.settings.ogImage
  const url = `/${locale}${path === "/" ? "" : path}`
  return {
    title: { absolute: title },
    description,
    alternates: alternates(locale, path),
    openGraph: {
      type,
      url,
      siteName: site.settings.siteName,
      title,
      description,
      locale: LOCALE_META[locale].ogLocale,
      alternateLocale: LOCALES.filter((l) => l !== locale).map((l) => LOCALE_META[l].ogLocale),
      ...(og ? { images: [{ url: og.url, width: og.width ?? undefined, height: og.height ?? undefined, alt: og.alt ?? title }] } : {}),
      ...(publishedTime ? { publishedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(og ? { images: [og.url] } : {}),
    },
  }
}

/** Organization + WebSite structured data (lets Google show the site name and logo). */
export function siteJsonLd(site: Site, locale: Locale) {
  const { settings, contact } = site
  const sameAs = [contact.facebookUrl, contact.linkedinUrl, contact.instagramUrl, contact.youtubeUrl, contact.tiktokUrl, contact.telegramUrl].filter(Boolean)
  const orgId = `${SITE_URL}/#organization`
  return [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": orgId,
      name: settings.siteName,
      legalName: settings.legalName,
      url: absoluteUrl(`/${locale}`),
      ...(settings.logo ? { logo: settings.logo.url } : {}),
      ...(sameAs.length ? { sameAs } : {}),
      contactPoint: [
        {
          "@type": "ContactPoint",
          contactType: "customer service",
          email: contact.email,
          ...(contact.phones[0] ? { telephone: contact.phones[0].replace(/\s/g, "") } : {}),
          availableLanguage: ["English", "Burmese"],
        },
      ],
      ...(contact.address ? { address: { "@type": "PostalAddress", streetAddress: contact.address, addressCountry: "MM" } } : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: settings.siteName,
      alternateName: [settings.legalName],
      url: absoluteUrl("/"),
      inLanguage: LOCALES.map((l) => LOCALE_META[l].htmlLang),
      publisher: { "@id": orgId },
    },
  ]
}

export function breadcrumbJsonLd(locale: Locale, items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(`/${locale}${item.path === "/" ? "" : item.path}`),
    })),
  }
}

export function faqJsonLd(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  }
}
