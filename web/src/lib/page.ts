import { DEFAULT_LOCALE, hasLocale, type Locale } from "./i18n"

/**
 * Awaits the `lang` route param. The proxy only lets /en and /my through, so an unknown
 * value can only come from Next's build-time validation; fall back to English there.
 */
export async function localeFrom(params: Promise<{ lang: string }>): Promise<Locale> {
  const { lang } = await params
  return hasLocale(lang) ? lang : DEFAULT_LOCALE
}
