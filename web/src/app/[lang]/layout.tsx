import type { Metadata, Viewport } from "next"
import { Manrope, Padauk } from "next/font/google"
import type { CSSProperties } from "react"
import { MotionProvider } from "@/components/motion/motion-provider"
import { SiteFooter } from "@/components/layout/site-footer"
import { SiteHeader } from "@/components/layout/site-header"
import { JsonLd } from "@/components/seo/json-ld"
import { AppImage } from "@/components/ui/app-image"
import { Icon } from "@/components/ui/icon"
import { getSite } from "@/lib/api"
import { SITE_URL } from "@/lib/config"
import { getDictionary, LOCALES, LOCALE_META } from "@/lib/i18n"
import { localeFrom } from "@/lib/page"
import { localeHref, pagePath, startProjectHref } from "@/lib/links"
import { alternates, siteJsonLd } from "@/lib/seo"
import "../globals.css"

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" })
const padauk = Padauk({ subsets: ["myanmar", "latin"], weight: ["400", "700"], variable: "--font-padauk", display: "swap" })

export async function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }))
}

export const viewport: Viewport = {
  themeColor: "#0066CC",
  width: "device-width",
  initialScale: 1,
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const lang = await localeFrom(params)
  const { settings } = await getSite(lang)
  return {
    metadataBase: new URL(SITE_URL),
    applicationName: settings.siteName,
    title: { default: settings.defaultSeoTitle, template: `%s | ${settings.siteName}` },
    description: settings.defaultSeoDescription,
    ...(settings.seoKeywords ? { keywords: settings.seoKeywords.split(",").map((k) => k.trim()).filter(Boolean) } : {}),
    alternates: alternates(lang, "/"),
    ...(settings.favicon
      ? { icons: { icon: [{ url: settings.favicon.url, type: settings.favicon.mimeType }], apple: [{ url: "/apple-icon.png" }] } }
      : {}),
    ...(settings.googleSiteVerification ? { verification: { google: settings.googleSiteVerification } } : {}),
    openGraph: { siteName: settings.siteName, locale: LOCALE_META[lang].ogLocale, type: "website" },
    formatDetection: { telephone: false },
  }
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[lang]">) {
  const lang = await localeFrom(params)
  const site = await getSite(lang)
  const dict = getDictionary(lang)
  const { settings } = site

  const links = site.navigation
    .filter((p) => p.showInNav && p.key !== "home")
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((p) => ({ key: p.key, href: localeHref(lang, pagePath(p.key)), label: p.navLabel }))
  const services = site.services.map((s) => ({
    href: localeHref(lang, `/services/${s.slug}`),
    title: s.title,
    icon: <Icon icon={s.icon} className="size-5" />,
  }))

  return (
    <html
      lang={LOCALE_META[lang].htmlLang}
      className={`${manrope.variable} ${padauk.variable}`}
      style={{ "--brand": settings.primaryColor } as CSSProperties}
      data-scroll-behavior="smooth"
    >
      <body>
        <a
          href="#main"
          className="fixed top-3 left-3 z-[60] -translate-y-24 rounded-full bg-primary px-4 py-2 font-semibold text-white focus:translate-y-0"
        >
          {dict.nav.skip}
        </a>
        <MotionProvider>
          <SiteHeader
            locale={lang}
            logo={
              settings.logo ? (
                <AppImage media={settings.logo} alt={settings.siteName} priority className="h-7 w-auto sm:h-8" />
              ) : (
                <span className="text-xl font-extrabold">{settings.siteName}</span>
              )
            }
            links={links}
            services={services}
            start={{ href: startProjectHref(lang, site.contact), label: dict.cta.startProject }}
            labels={{ menu: dict.nav.menu, close: dict.nav.close, language: dict.nav.language, home: dict.nav.home }}
          />
          <main id="main">{children}</main>
          <SiteFooter site={site} locale={lang} dict={dict} />
        </MotionProvider>
        <JsonLd data={siteJsonLd(site, lang)} />
      </body>
    </html>
  )
}
