import { Clock, Mail, MapPin, Phone } from "lucide-react"
import type { Metadata } from "next"
import type { ReactNode } from "react"
import { ContactForm } from "@/components/contact/contact-form"
import { Reveal } from "@/components/motion/reveal"
import { PageHero } from "@/components/sections/blocks"
import { JsonLd } from "@/components/seo/json-ld"
import { MessengerIcon, TelegramIcon, ViberIcon } from "@/components/ui/brand-icons"
import { Container } from "@/components/ui/section-heading"
import { getContact, getSite } from "@/lib/api"
import { getDictionary } from "@/lib/i18n"
import { localeHref, telHref, viberHref } from "@/lib/links"
import { localeFrom } from "@/lib/page"
import { absoluteUrl, breadcrumbJsonLd, pageMetadata } from "@/lib/seo"

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const lang = await localeFrom(params)
  const [site, { page }] = await Promise.all([getSite(lang), getContact(lang)])
  return pageMetadata({ site, locale: lang, path: "/contact", title: page.seoTitle, description: page.seoDescription, image: page.ogImage })
}

function Channel({ href, icon, label, value, tone }: { href: string; icon: ReactNode; label: string; value: string; tone: string }) {
  const external = /^https?:/.test(href)
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="group flex items-center gap-4 rounded-[22px] border border-hairline bg-surface p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary-container-strong hover:shadow-[0_18px_40px_-28px_rgb(0_102_204/0.6)]"
    >
      <span className={`grid size-12 shrink-0 place-items-center rounded-2xl text-white ${tone}`}>{icon}</span>
      <span className="min-w-0">
        <span className="block text-[13px] font-semibold text-ink-muted">{label}</span>
        <span className="block truncate text-[15px] font-bold text-ink group-hover:text-primary">{value}</span>
      </span>
    </a>
  )
}

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const lang = await localeFrom(params)
  const data = await getContact(lang)
  const dict = getDictionary(lang)
  const c = data.contact
  const s = data.page.sections
  const handle = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")

  return (
    <>
      <PageHero section={s.hero} />
      <section className="pb-20 lg:pb-28">
        <Container className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
          <div className="flex flex-col gap-8">
            <Reveal>
              <h2 className="text-title-lg font-bold">{s.channels?.title ?? dict.contact.channels}</h2>
              {s.channels?.subtitle && <p className="mt-1.5 text-body-md text-ink-variant">{s.channels.subtitle}</p>}
              <div className="mt-6 grid gap-3">
                {c.messengerUrl && (
                  <Channel href={c.messengerUrl} icon={<MessengerIcon className="size-6" />} label={dict.contact.messenger} value={dict.cta.startProject} tone="bg-gradient-to-br from-[#0A7CFF] to-[#A033FF]" />
                )}
                {c.telegramUrl && <Channel href={c.telegramUrl} icon={<TelegramIcon className="size-6" />} label={dict.contact.telegram} value={handle(c.telegramUrl)} tone="bg-[#229ED9]" />}
                {c.viberNumber && <Channel href={viberHref(c.viberNumber)} icon={<ViberIcon className="size-6" />} label={dict.contact.viber} value={c.viberNumber} tone="bg-[#7360F2]" />}
                {c.phones.map((p) => (
                  <Channel key={p} href={telHref(p)} icon={<Phone className="size-5" />} label={dict.contact.phone} value={p} tone="bg-primary" />
                ))}
                <Channel href={`mailto:${c.email}`} icon={<Mail className="size-5" />} label={dict.contact.email} value={c.email} tone="bg-navy" />
              </div>
            </Reveal>

            {(c.address || c.businessHours) && (
              <Reveal delay={0.1} className="rounded-[22px] border border-hairline bg-surface-dim p-6">
                {c.address && (
                  <p className="flex items-start gap-3">
                    <MapPin className="mt-0.5 size-5 shrink-0 text-primary" />
                    <span>
                      <span className="block text-[13px] font-semibold text-ink-muted">{dict.contact.address}</span>
                      <span className="font-semibold">{c.address}</span>
                    </span>
                  </p>
                )}
                {c.businessHours && (
                  <p className="mt-4 flex items-start gap-3">
                    <Clock className="mt-0.5 size-5 shrink-0 text-primary" />
                    <span>
                      <span className="block text-[13px] font-semibold text-ink-muted">{dict.contact.hours}</span>
                      <span className="font-semibold">{c.businessHours}</span>
                    </span>
                  </p>
                )}
              </Reveal>
            )}

            {c.mapEmbedUrl && (
              <Reveal delay={0.15} className="overflow-hidden rounded-[22px] border border-hairline">
                <iframe
                  src={c.mapEmbedUrl}
                  title={dict.contact.address}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="aspect-[4/3] w-full border-0"
                  sandbox="allow-scripts allow-same-origin allow-popups"
                />
              </Reveal>
            )}
          </div>

          <Reveal delay={0.1} id="form" className="rounded-[28px] border border-hairline bg-surface p-6 shadow-[0_30px_60px_-40px_rgb(15_23_42/0.35)] sm:p-10">
            {s.form?.title && <h2 className="text-headline-md font-extrabold">{s.form.title}</h2>}
            {s.form?.subtitle && <p className="mt-2 text-body-md text-ink-variant">{s.form.subtitle}</p>}
            <div className="mt-8">
              <ContactForm locale={lang} labels={dict.contact.form} services={data.services.map((sv) => sv.title)} submitLabel={s.form?.ctaLabel} />
            </div>
          </Reveal>
        </Container>
      </section>
      <JsonLd
        data={[
          breadcrumbJsonLd(lang, [
            { name: dict.nav.home, path: "/" },
            { name: data.page.navLabel, path: "/contact" },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "ContactPage",
            url: absoluteUrl(localeHref(lang, "/contact")),
            about: { "@id": `${absoluteUrl("")}/#organization` },
          },
        ]}
      />
    </>
  )
}
