import type { Locale } from "./i18n"
import type { Site } from "./types"

/** Prefixes a site path with the locale: `/about` → `/my/about`. */
export const localeHref = (locale: Locale, path = "/") => {
  const clean = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`
  return `/${locale}${clean}`
}

export const pagePath = (key: string) => (key === "home" ? "/" : `/${key}`)

export const isExternal = (href: string) => /^(https?:|mailto:|tel:|viber:)/i.test(href)

/** The "Start Project" target managed in Contact Info (Facebook Messenger), else the contact page. */
export const startProjectHref = (locale: Locale, contact: Site["contact"]) => contact.messengerUrl || localeHref(locale, "/contact")

/**
 * Resolves CMS link values: `#start-project` → Messenger, `/path` → localised path,
 * absolute URLs unchanged.
 */
export function resolveHref(locale: Locale, url: string | null | undefined, contact: Site["contact"]) {
  if (!url) return null
  if (url === "#start-project") return startProjectHref(locale, contact)
  if (url.startsWith("/")) return localeHref(locale, url)
  return url
}

export const viberHref = (number: string) => `viber://chat?number=${encodeURIComponent(number.replace(/[^\d+]/g, ""))}`
export const telHref = (number: string) => `tel:${number.replace(/[^\d+]/g, "")}`
