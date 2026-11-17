import { ArrowUpRight } from "lucide-react"
import Link from "next/link"
import type { ReactNode } from "react"
import { isExternal } from "@/lib/links"
import { cn } from "@/lib/utils"

type Variant = "primary" | "outline" | "light" | "ghost-light" | "soft"

const variants: Record<Variant, string> = {
  primary:
    "bg-primary text-white shadow-[0_10px_24px_-10px_rgb(0_102_204/0.65)] hover:bg-primary-strong hover:shadow-[0_14px_30px_-10px_rgb(0_102_204/0.7)]",
  outline: "border border-outline bg-surface text-ink hover:border-ink",
  soft: "bg-primary-container-pale text-on-primary-container hover:bg-primary-container",
  light: "bg-white text-primary-strong hover:bg-primary-container-pale",
  "ghost-light": "border border-white/35 text-white hover:border-white hover:bg-white/10",
}

/**
 * Pill call-to-action. Internal paths use next/link; absolute URLs (Messenger, Telegram,
 * mailto, tel…) open safely in a new tab.
 */
export function ButtonLink({
  href,
  children,
  variant = "primary",
  size = "md",
  arrow = true,
  className,
}: {
  href: string
  children: ReactNode
  variant?: Variant
  size?: "md" | "lg"
  arrow?: boolean
  className?: string
}) {
  const classes = cn(
    "group inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-all duration-300 ease-apex active:translate-y-px",
    size === "lg" ? "h-13 px-7 text-[15px]" : "h-11 px-5 text-[14px]",
    variants[variant],
    className,
  )
  const content = (
    <>
      <span>{children}</span>
      {arrow && (
        <span className="relative -mr-1 grid size-5 place-items-center overflow-hidden" aria-hidden>
          <ArrowUpRight className="size-4 transition-transform duration-300 ease-apex group-hover:translate-x-4 group-hover:-translate-y-4" />
          <ArrowUpRight className="absolute size-4 -translate-x-4 translate-y-4 transition-transform duration-300 ease-apex group-hover:translate-x-0 group-hover:translate-y-0" />
        </span>
      )}
    </>
  )
  if (isExternal(href)) {
    const newTab = /^https?:/i.test(href)
    return (
      <a href={href} className={classes} {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {content}
      </a>
    )
  }
  return (
    <Link href={href} className={classes}>
      {content}
    </Link>
  )
}
