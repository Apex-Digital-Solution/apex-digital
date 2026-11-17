import { Container } from "@/components/ui/section-heading"
import { ButtonLink } from "@/components/ui/button-link"
import { getDictionary, hasLocale } from "@/lib/i18n"
import { lang } from "next/root-params"

export default async function NotFound() {
  const value = await lang()
  const locale = hasLocale(value) ? value : "en"
  const dict = getDictionary(locale)
  return (
    <section className="bg-blueprint relative overflow-hidden pt-40 pb-32">
      <Container className="flex flex-col items-center text-center">
        <p className="text-[120px] leading-none font-extrabold tracking-tighter text-primary-container-strong sm:text-[180px]">404</p>
        <h1 className="mt-4 text-headline-md font-extrabold">{dict.notFound.title}</h1>
        <p className="mt-3 max-w-md text-body-lg text-ink-variant">{dict.notFound.text}</p>
        <ButtonLink href={`/${locale}`} className="mt-8">
          {dict.notFound.back}
        </ButtonLink>
      </Container>
    </section>
  )
}
