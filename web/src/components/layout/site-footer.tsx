import { Mail, MapPin, Phone } from "lucide-react"
import { cacheLife } from "next/cache"
import Link from "next/link"
import { AppImage } from "@/components/ui/app-image"
import { FacebookIcon, InstagramIcon, LinkedInIcon, TelegramIcon, TikTokIcon, YouTubeIcon } from "@/components/ui/brand-icons"
import { Container } from "@/components/ui/section-heading"
import type { Dictionary, Locale } from "@/lib/i18n"
import { localeHref, pagePath, telHref } from "@/lib/links"
import type { Site } from "@/lib/types"

/** Current year, cached so the footer stays part of the static shell. */
async function CopyrightYear() {
  "use cache"
  cacheLife("days")
  return <>{new Date().getFullYear()}</>
}

export function SiteFooter({ site, locale, dict }: { site: Site; locale: Locale; dict: Dictionary }) {
  const { settings, contact } = site
  const pages = site.navigation.filter((p) => p.key !== "home").sort((a, b) => a.sortOrder - b.sortOrder)
  const socials = [
    { href: contact.facebookUrl, label: "Facebook", icon: FacebookIcon },
    { href: contact.linkedinUrl, label: "LinkedIn", icon: LinkedInIcon },
    { href: contact.instagramUrl, label: "Instagram", icon: InstagramIcon },
    { href: contact.youtubeUrl, label: "YouTube", icon: YouTubeIcon },
    { href: contact.tiktokUrl, label: "TikTok", icon: TikTokIcon },
    { href: contact.telegramUrl, label: "Telegram", icon: TelegramIcon },
  ].filter((s): s is typeof s & { href: string } => !!s.href)

  return (
    <footer className="relative overflow-hidden bg-navy text-white/70">
      <div className="bg-blueprint pointer-events-none absolute inset-0 opacity-[0.07] invert" aria-hidden />
      <Container className="relative">
        <div className="grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:py-20">
          <div className="max-w-sm">
            <Link href={localeHref(locale)} aria-label={settings.siteName} className="inline-block">
              {settings.footerLogo ? (
                <AppImage media={settings.footerLogo} alt={settings.siteName} className="h-8 w-auto" />
              ) : (
                <span className="text-2xl font-extrabold text-white">{settings.siteName}</span>
              )}
            </Link>
            {settings.footerText && <p className="mt-6 text-body-md">{settings.footerText}</p>}
            {socials.length > 0 && (
              <ul className="mt-8 flex flex-wrap gap-2" aria-label={dict.footer.follow}>
                {socials.map(({ href, label, icon: SocialIcon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="grid size-10 place-items-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-white hover:bg-white hover:text-navy"
                    >
                      <SocialIcon className="size-[18px]" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <nav aria-label={dict.footer.explore}>
            <p className="text-label font-bold tracking-[0.14em] text-white uppercase">{dict.footer.explore}</p>
            <ul className="mt-5 space-y-3">
              {pages.map((p) => (
                <li key={p.key}>
                  <Link href={localeHref(locale, pagePath(p.key))} className="transition-colors hover:text-white">
                    {p.navLabel}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label={dict.footer.services}>
            <p className="text-label font-bold tracking-[0.14em] text-white uppercase">{dict.footer.services}</p>
            <ul className="mt-5 space-y-3">
              {site.services.map((s) => (
                <li key={s.slug}>
                  <Link href={localeHref(locale, `/services/${s.slug}`)} className="transition-colors hover:text-white">
                    {s.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="text-label font-bold tracking-[0.14em] text-white uppercase">{dict.footer.contact}</p>
            <ul className="mt-5 space-y-4">
              {contact.phones.map((phone) => (
                <li key={phone}>
                  <a href={telHref(phone)} className="flex items-start gap-3 transition-colors hover:text-white">
                    <Phone className="mt-0.5 size-4 shrink-0 text-primary-container-strong" /> {phone}
                  </a>
                </li>
              ))}
              <li>
                <a href={`mailto:${contact.email}`} className="flex items-start gap-3 break-all transition-colors hover:text-white">
                  <Mail className="mt-0.5 size-4 shrink-0 text-primary-container-strong" /> {contact.email}
                </a>
              </li>
              {contact.address && (
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-primary-container-strong" />
                  <span>
                    {contact.address}
                    {contact.businessHours && <span className="mt-1 block text-white/50">{contact.businessHours}</span>}
                  </span>
                </li>
              )}
            </ul>
          </div>
        </div>
        <div className="flex flex-col gap-3 border-t border-white/10 py-6 text-[13px] text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <CopyrightYear /> {settings.legalName}. {settings.copyrightText || dict.footer.rights}
          </p>
          <p>{settings.tagline}</p>
        </div>
      </Container>
    </footer>
  )
}
