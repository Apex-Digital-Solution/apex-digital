import type { ReactNode } from "react"
import { Reveal } from "@/components/motion/reveal"
import { cn } from "@/lib/utils"

export function Eyebrow({ children, tone = "light" }: { children: ReactNode; tone?: "light" | "dark" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-label font-bold tracking-[0.14em] uppercase",
        tone === "dark" ? "text-primary-container-strong" : "text-primary",
      )}
    >
      <span className="flex gap-[3px]" aria-hidden>
        <span className="h-[3px] w-3 rounded-full bg-current" />
        <span className="h-[3px] w-2 rounded-full bg-current opacity-60" />
        <span className="h-[3px] w-1.5 rounded-full bg-current opacity-30" />
      </span>
      {children}
    </span>
  )
}

/** Eyebrow + title + subtitle block used at the top of most sections. */
export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "left",
  action,
  tone = "light",
  className,
  as: Tag = "h2",
}: {
  eyebrow?: string | null
  title?: string | null
  subtitle?: string | null
  align?: "left" | "center"
  action?: ReactNode
  tone?: "light" | "dark"
  className?: string
  as?: "h1" | "h2"
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-6 md:flex-row md:items-end md:justify-between",
        align === "center" && "items-center text-center md:flex-col md:items-center",
        className,
      )}
    >
      <Reveal className={cn("max-w-3xl", align === "center" && "mx-auto")}>
        {eyebrow && <Eyebrow tone={tone}>{eyebrow}</Eyebrow>}
        {title && (
          <Tag className={cn("mt-4 text-headline-lg font-extrabold text-balance", tone === "dark" ? "text-white" : "text-ink")}>{title}</Tag>
        )}
        {subtitle && <p className={cn("mt-5 max-w-2xl text-body-lg text-pretty", tone === "dark" ? "text-white/70" : "text-ink-variant", align === "center" && "mx-auto")}>{subtitle}</p>}
      </Reveal>
      {action && <Reveal delay={0.1} className="shrink-0">{action}</Reveal>}
    </div>
  )
}

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-[1240px] px-5 sm:px-8", className)}>{children}</div>
}
