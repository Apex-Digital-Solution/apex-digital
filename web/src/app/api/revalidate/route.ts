import { revalidateTag } from "next/cache"
import { createHash, timingSafeEqual } from "node:crypto"
import type { NextRequest } from "next/server"

/** Tags the API may expire: admin permission modules (see src/lib/api.ts). */
const ALLOWED = new Set([
  "all",
  "media",
  "settings",
  "contact_info",
  "pages",
  "services",
  "approach",
  "projects",
  "clients",
  "team",
  "testimonials",
  "stats",
  "faqs",
  "blog",
])

const digest = (s: string) => createHash("sha256").update(s).digest()

function authorised(request: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET
  const given = request.headers.get("x-revalidate-secret")
  if (!secret || !given) return false
  return timingSafeEqual(digest(given), digest(secret))
}

/**
 * Called by the API after content is saved in the admin panel:
 *   POST /api/revalidate  { "tags": ["services"] }  + header x-revalidate-secret
 * Expires the cached pages that read those modules; the next visit renders fresh content.
 */
export async function POST(request: NextRequest) {
  if (!authorised(request)) return Response.json({ revalidated: false, message: "Unauthorized" }, { status: 401 })

  let tags: unknown
  try {
    tags = ((await request.json()) as { tags?: unknown }).tags
  } catch {
    return Response.json({ revalidated: false, message: "Invalid JSON" }, { status: 400 })
  }
  if (!Array.isArray(tags) || tags.length > 20) return Response.json({ revalidated: false, message: "tags must be an array" }, { status: 400 })

  const valid = tags.filter((t): t is string => typeof t === "string" && ALLOWED.has(t))
  // Editors expect to see their change on the next refresh, so expire immediately.
  for (const tag of valid) revalidateTag(tag, { expire: 0 })
  return Response.json({ revalidated: true, tags: valid })
}
