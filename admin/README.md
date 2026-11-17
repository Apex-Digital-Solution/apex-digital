# Apex Digital Admin

Mobile-responsive admin panel for the Apex Digital website. React 19 + Vite, Tailwind CSS v4,
shadcn/ui (Radix), TanStack Query, React Hook Form + Zod. Styled to `../DESIGN.md`.

Everything the public website shows is edited here: brand, logos, SEO, every page section,
services, approach, projects, clients, team, testimonials, stats, FAQs, blog, media, contact
details, plus the inquiry inbox and user/role management.

## Run

```bash
cp .env.example .env.local   # API URL, website URL
npm install
npm run dev                  # http://localhost:5173  (API must run on :4000)
npm run build                # type-check + production build to dist/
npm run lint
```

Seeded logins (see `../api/.env`): **Bob** — Super Admin, **Alice** — Content Creator.

## How it's organised

```
src/
  main.tsx, router.tsx        providers + code-split routes
  auth/                       session (access token in memory, refresh cookie), route guards
  lib/                        API client, types, navigation, formatting
  components/
    ui/                       shadcn primitives, re-tuned to DESIGN.md geometry
    layout/                   app shell: 270px sidebar, SidebarSearch (⌘K / Ctrl+K), command palette
    admin/                    PageHeader, SearchInput (38px, ⌘F), DataTable, Pagination footer, confirm dialog
    form/                     bilingual EN/MM inputs, lists, tags, icon picker, section items
    media/                    media picker + uploader
  features/
    resources/                config-driven CRUD for all content collections (one list + one editor)
    pages/                    page sections editor, SEO with Google result preview
    settings/ media/ messages/ users/ roles/ dashboard/ profile/ auth/
```

### Adding a content collection

Collections are declared once in `features/resources/configs.tsx` (endpoint, permission module,
table columns and form sections). The shared list page provides search, publish filter,
pagination, publish toggle, delete and drag-to-reorder; the shared editor renders the fields,
validates them with Zod and maps them to the API's DTOs.

## Design system notes

- Tokens live in `src/index.css` (`@theme`): APEX blue `#0066CC`, semantic success/info/caution/danger
  palettes, typography scale (`text-headline-md`, `text-label-sm`, …) and radius tokens.
- Inputs are 40px pills, list search 38px pills, compact POS actions (`variant="pos"`) 40px / 10px radius,
  login inputs 48px / 12px, pagination buttons 32px / 8px, cards 20px.
- English UI uses Manrope, the login screen Inter; Burmese text falls back to Myanmar Sangam MN / Padauk.
- Visible primary focus rings, labelled icon-only buttons, reduced-motion respected.

## Security

- The access token is kept in memory only; the refresh token is an httpOnly cookie scoped to the
  API's `/auth` path and rotated on every refresh (single-flight in `lib/api.ts`).
- The UI hides what a role can't do, but every rule is enforced by the API.
- `noindex, nofollow` keeps the admin out of search engines.
