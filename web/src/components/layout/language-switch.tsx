"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LOCALES, LOCALE_META, type Locale } from "@/lib/i18n"
import { cn } from "@/lib/utils"

/** EN | MM pill. Keeps the visitor on the same page and remembers the choice for `/`. */
export function LanguageSwitch({ locale, tone = "light", label }: { locale: Locale; tone?: "light" | "dark"; label: string }) {
  const pathname = usePathname() ?? `/${locale}`
  const rest = pathname.replace(/^\/(en|my)(?=\/|$)/, "")

  return (
    <nav aria-label={label} className={cn("flex items-center rounded-full p-1", tone === "dark" ? "bg-white/10" : "bg-surface-container")}>
      {LOCALES.map((l) => {
        const active = l === locale
        return (
          <Link
            key={l}
            href={`/${l}${rest}`}
            hrefLang={LOCALE_META[l].htmlLang}
            lang={LOCALE_META[l].htmlLang}
            aria-current={active ? "true" : undefined}
            onClick={() => {
              document.cookie = `NEXT_LOCALE=${l}; path=/; max-age=31536000; samesite=lax`
            }}
            className={cn(
              "grid h-8 min-w-11 place-items-center rounded-full px-3 text-[12px] font-bold tracking-wide transition-colors",
              active
                ? tone === "dark"
                  ? "bg-white text-primary-strong"
                  : "bg-surface text-ink shadow-[0_1px_3px_rgb(15_23_42/0.12)]"
                : tone === "dark"
                  ? "text-white/70 hover:text-white"
                  : "text-ink-variant hover:text-ink",
            )}
          >
            {LOCALE_META[l].short}
          </Link>
        )
      })}
    </nav>
  )
}
