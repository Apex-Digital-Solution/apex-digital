# Apex Digital API

NestJS 11 + Prisma 7 (MySQL 8) content API for the Apex Digital marketing website (`../web`)
and admin panel (`../admin`).

- **Public API** (`/api/v1/public/*`) — published, localised content for the website.
- **Admin API** (`/api/v1/admin/*`) — content, media, inbox, users and roles; JWT + module permissions.
- **Swagger UI** — <http://localhost:4000/docs> (JSON at `/docs/openapi.json`)
- **Postman** — `docs/apex-digital.postman_collection.json` + `docs/apex-digital.postman_environment.json`

## Quick start

```bash
# from the repository root: start MySQL
docker compose up -d

cd api
cp .env.example .env            # then set JWT_ACCESS_SECRET and WEB_REVALIDATE_SECRET
npm install                     # also runs `prisma generate`
npx prisma migrate deploy       # create tables
npm run db:seed                 # roles, demo users, content, logo and placeholder images
npm run start:dev               # http://localhost:4000/api/v1
```

`prisma migrate dev` needs a shadow database, so the MySQL user must be allowed to create
databases. For the local Docker container:

```bash
docker exec apex-digital-mysql-1 mysql -uroot -proot -e "GRANT ALL PRIVILEGES ON *.* TO 'apex'@'%'; FLUSH PRIVILEGES;"
```

### Demo accounts (seed, local only)

| User  | Role            | Can manage                                       |
| ----- | --------------- | ------------------------------------------------ |
| Bob   | Super Admin     | Everything, including users, roles and the inbox |
| Alice | Content Creator | All website content and media (create/edit/delete) |

E-mails and passwords come from `SEED_*` variables in `.env` (see `.env.example`).
Change them before seeding any shared environment.

## Scripts

| Script                 | What it does                                                     |
| ---------------------- | ---------------------------------------------------------------- |
| `npm run start:dev`    | Watch mode                                                       |
| `npm run build`        | Generate Prisma client + compile to `dist/`                      |
| `npm run db:seed`      | Idempotent seed (never overwrites content edited in the admin)   |
| `npm run prisma:migrate` | Create a migration after editing `prisma/schema.prisma`        |
| `npm run docs:postman` | Regenerate `docs/openapi.json` and the Postman collection        |
| `npm run test:e2e`     | E2E tests against the seeded database                            |
| `npm run lint`         | ESLint + Prettier                                                |

## Architecture

```
src/
  main.ts                 bootstrap: helmet, CORS, body limits, static /uploads, validation, Swagger
  app.module.ts           global guards (throttle → JWT → permissions), interceptors, filter
  config/                 validated environment (fails fast on bad config)
  prisma/                 PrismaService (MariaDB/MySQL driver adapter)
  common/
    i18n/                 { en, my } localised text helpers + DTOs
    permissions/          module × action permission catalogue
    decorators/ guards/   @Public, @RequirePermission, @CurrentUser, JwtAuthGuard, PermissionsGuard
    filters/ interceptors/ error envelope, { data, meta } envelope + media URLs
    dto/ utils/           pagination, validators, slugs, password hashing
  modules/
    auth/                 login, rotating refresh cookie, profile, password
    users/ roles/         user & role management (Super Admin protections)
    media/                uploads (validated, re-encoded, EXIF stripped) + storage driver
    content/<module>/     settings, contact-info, pages, services, approach, projects,
                          clients, team, testimonials, stats, faqs, blog — controller/service/dto each
    messages/             contact-form inbox
    contact/              public form: Turnstile, honeypot, e-mail + Telegram notifications
    public/               read-only website endpoints (published content, localised)
    dashboard/ health/ revalidation/
```

### Localised content

Every translatable field is stored as JSON `{ "en": "...", "my": "..." }` (`my` = Burmese).
Admin endpoints read/write both languages; public endpoints take `?locale=en|my` and return
plain strings, falling back to English when the Burmese text is empty.

### Response shape

```jsonc
{ "data": { ... } }                                         // single
{ "data": [ ... ], "meta": { "page": 1, "pageSize": 10, "total": 42, "totalPages": 5 } }
{ "statusCode": 409, "error": "CONFLICT", "message": "...", "path": "...", "timestamp": "..." }
```

Lists use a 1-based `page`, default `pageSize` 10, server-side `search`, and newest-first
ordering (`createdAt desc, id desc`). Orderable collections also accept `sort=order` and
`PATCH /admin/<module>/reorder { ids: [...] }`.

## Permissions

Roles hold `module:action` grants. Modules: `settings, contact_info, pages, services, approach,
projects, clients, team, testimonials, stats, faqs, blog, media, messages, users, roles`.
Actions: `view, create, update, delete` (singletons only `view, update`).

- The **Super Admin** role is a system role: it always has every permission and cannot be edited or deleted.
- Only a Super Admin can create, edit or delete Super Admin users, or assign that role.
- Non-super-admins can only grant permissions they hold themselves (no privilege escalation),
  cannot edit their own role, deactivate or delete themselves.
- At least one active Super Admin must always remain.
- Permissions are re-read on every request, so role changes and deactivation apply immediately.

## Security

| Threat                          | Mitigation                                                                                       |
| ------------------------------- | ------------------------------------------------------------------------------------------------ |
| Brute force / credential stuffing | 5 logins/min/IP, account lock for 15 min after 5 failures, constant-time response for unknown e-mails, Argon2id hashes |
| Token theft                     | 15-min access JWT (HS256, issuer/audience pinned); refresh token is opaque, hashed at rest, httpOnly cookie scoped to `/api/v1/auth`, rotated on every use, reuse of an old token revokes the session |
| CSRF on cookie endpoints        | SameSite cookie + Origin allow-list on `/auth/refresh` and `/auth/logout`                         |
| Spam / bots on the contact form | Cloudflare Turnstile (server-verified), honeypot field, 5 submissions / 10 min / IP               |
| Abuse / DoS                     | Global 120 req/min/IP, 1 MB JSON limit, 5 MB uploads, compression                                |
| Injection / mass assignment     | Prisma parameterised queries, `whitelist` + `forbidNonWhitelisted` validation on every DTO        |
| Malicious uploads               | Content sniffing (not extension), rasters re-encoded with EXIF stripped, unsafe SVG rejected, served with `nosniff` + sandbox CSP |
| Stored XSS via links            | Link fields accept only paths, anchors, http(s), mailto: and tel:                                 |
| Information leaks               | Uniform error envelope, no stack traces or SQL in responses, password/token hashes never serialised |
| Headers                         | Helmet (CSP, HSTS, frame-ancestors none, no `x-powered-by`), strict CORS allow-list               |

Behind a reverse proxy set `TRUST_PROXY` (e.g. `1`) so rate limits see the real client IP.
The website's server can send `x-apex-server-key: <WEB_REVALIDATE_SECRET>` to bypass rate
limiting during static builds — keep that secret server-side only.

## Website revalidation

After any successful write to a content module, the API debounces a
`POST WEB_REVALIDATE_URL` with header `x-revalidate-secret` and body `{ "tags": ["services"] }`,
so the Next.js site refreshes only the affected pages.

## Contact notifications

Set `SMTP_*` / `MAIL_TO` for e-mail and `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID` for Telegram.
Unset channels are skipped. `TURNSTILE_SECRET_KEY` in `.env.example` is Cloudflare's
always-pass **test** secret; the API refuses to start in production with it.
