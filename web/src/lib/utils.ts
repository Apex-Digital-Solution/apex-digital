type ClassValue = string | false | null | undefined | 0

/** Tiny className joiner (no runtime dependency needed). */
export const cn = (...classes: ClassValue[]) => classes.filter(Boolean).join(" ")

const fmt = {
  en: new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }),
  my: new Intl.DateTimeFormat("my-MM", { day: "numeric", month: "long", year: "numeric" }),
}
export const formatDate = (iso: string, locale: "en" | "my") => fmt[locale].format(new Date(iso))

/** ~200 words per minute; Burmese is denser, count characters instead. */
export function readingMinutes(text: string, locale: "en" | "my") {
  const units = locale === "my" ? text.replace(/\s/g, "").length / 500 : text.split(/\s+/).length / 200
  return Math.max(1, Math.round(units))
}

const MM_DIGITS = "၀၁၂၃၄၅၆၇၈၉"
export const localDigits = (value: string | number, locale: "en" | "my") =>
  locale === "my" ? String(value).replace(/\d/g, (d) => MM_DIGITS[Number(d)]!) : String(value)

/** "Daw Khin Myo" → "KM" (skips Burmese honorifics). */
export function initialsOf(name: string) {
  return name
    .replace(/^(Daw|U|Dr\.?|Ko|Ma|Mg|Saw)\s+/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("")
}
