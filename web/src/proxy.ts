import { NextResponse, type NextRequest } from "next/server"

const LOCALES = ["en", "my"]

/** Cookie (explicit choice) → Accept-Language (Burmese) → English. */
function pickLocale(request: NextRequest) {
  const saved = request.cookies.get("NEXT_LOCALE")?.value
  if (saved && LOCALES.includes(saved)) return saved
  const accept = request.headers.get("accept-language") ?? ""
  return /\bmy\b/i.test(accept.split(",")[0] ?? "") ? "my" : "en"
}

/** Every page lives under /en or /my; anything else is redirected to the visitor's language. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const hasLocale = LOCALES.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))
  if (hasLocale) return NextResponse.next()

  const url = request.nextUrl.clone()
  url.pathname = `/${pickLocale(request)}${pathname === "/" ? "" : pathname}`
  // 307 for "/" (language depends on the visitor); permanent for old/deep links.
  return NextResponse.redirect(url, pathname === "/" ? 307 : 308)
}

export const config = {
  // Skip Next internals, API routes and files with an extension (images, sitemap.xml, robots.txt…).
  matcher: ["/((?!_next|api|.*\\..*).*)"],
}
