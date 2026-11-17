import { notFound } from "next/navigation"

/** Any unknown path under a locale renders the localised 404 page. */
export async function generateStaticParams() {
  return [{ rest: ["__not-found__"] }]
}

/** This route always 404s, so there is no shell to validate. */
export const instant = false

export default function CatchAll() {
  notFound()
}
