import * as Lucide from "lucide-react"
import type { LucideProps } from "lucide-react"

const toPascal = (name: string) =>
  name
    .split("-")
    .map((p) => (p ? p[0]!.toUpperCase() + p.slice(1) : ""))
    .join("")

/**
 * Renders a lucide icon by its kebab-case name (as stored in the CMS) on the server,
 * so icons cost no client JavaScript. Unknown names fall back to `fallback`.
 */
export function Icon({ icon: name, fallback = "sparkles", ...props }: { icon?: string | null; fallback?: string } & Omit<LucideProps, "name">) {
  const lib = Lucide as unknown as Record<string, React.ComponentType<LucideProps> | undefined>
  const Cmp = (name && lib[toPascal(name)]) || lib[toPascal(fallback)] || Lucide.Sparkles
  return <Cmp aria-hidden strokeWidth={1.75} {...props} />
}
