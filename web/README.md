# Apex Digital Website

Next.js 16 (App Router, Cache Components, Turbopack) marketing site. Every word, image and
link comes from the NestJS API (`../api`) and is edited in the admin panel (`../admin`).

## Run

```bash
cp .env.example .env.local   # set REVALIDATE_SECRET = API's WEB_REVALIDATE_SECRET
npm install
npm run dev                  # http://localhost:3000  → redirects to /en or /my
npm run build && npm start   # production (API must be reachable during the build)
```

| Variable | Purpose |
| --- | --- |
| `API_URL` | Server-side API base (e.g. `http://api:4000/api/v1` inside Docker) |
| `REVALIDATE_SECRET` | Shared with the API: authenticates `/api/revalidate` and bypasses the API rate limit for builds |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL used for canonical/hreflang/sitemap/JSON-LD |
| `NEXT_PUBLIC_API_URL` | Public API URL (contact form, image host) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Cloudflare Turnstile site key (`.env.example` holds the always-pass **test** key) |
| `IMAGES_ALLOW_LOCAL_IP` | `true` only in local dev, so next/image can optimise images from `localhost` |

## Pages

`/[lang]` with `lang` = `en` | `my`: home, about (team), services + `/services/[slug]`, approach,
projects (+ clients), blog + `/blog/[slug]`, contact. `src/proxy.ts` sends `/` and any path
without a locale to the visitor's language (cookie → `Accept-Language` → English).

## Content & caching

- `src/lib/api.ts` — each fetcher uses `'use cache'` + `cacheTag(<admin modules>)`.
- After a save in the admin, the API calls `POST /api/revalidate { tags }`; only pages that read
  those modules are refreshed. Unknown slugs render on demand (ISR) and are then cached.
- UI strings that aren't CMS content live in `src/lib/i18n.ts` (English + Myanmar).

## SEO

- Per-page `<title>`/description/Open Graph/Twitter from the CMS, canonical + `hreflang`
  (`en`, `my`, `x-default`), `sitemap.xml` with language alternates, `robots.txt`.
- JSON-LD: `Organization` + `WebSite` (site name & logo in Google), `BreadcrumbList`,
  `FAQPage`, `Service`, `Blog`/`BlogPosting`, `ContactPage`.
- Favicons: `src/app/favicon.ico`, `icon.svg`, `apple-icon.png`, plus the CMS favicon.
- Google decides whether to show sitelinks; clear page titles, internal links, the sitemap and
  structured data make them likely once the domain is verified in Search Console
  (paste the token in **Admin › Site Settings**).

## Design & motion

DESIGN.md tokens (APEX blue, Manrope; Burmese uses Myanmar Sangam MN / Padauk with larger line
height), a light "blueprint" grid, word-by-word headline reveal, scroll reveals, a project
showcase marquee, count-up stats and a scroll-drawn process timeline — all disabled for visitors
who prefer reduced motion.
