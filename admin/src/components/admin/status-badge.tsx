import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

type Tone = "success" | "neutral" | "info" | "caution" | "danger" | "primary"

const tones: Record<Tone, string> = {
  success: "bg-success-container text-success",
  neutral: "bg-surface-container text-on-surface-variant",
  info: "bg-info-container-pale text-info-strong",
  caution: "bg-caution-container text-caution-strong",
  danger: "bg-danger-container text-danger-strong",
  primary: "bg-primary-container-pale text-on-primary-container",
}

export function StatusBadge({ tone = "neutral", children, dot = true, className }: { tone?: Tone; children: ReactNode; dot?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-label-sm whitespace-nowrap", tones[tone], className)}>
      {dot && <span className="size-1.5 rounded-full bg-current" aria-hidden />}
      {children}
    </span>
  )
}

export function PublishedBadge({ published }: { published?: boolean }) {
  return published ? <StatusBadge tone="success">Published</StatusBadge> : <StatusBadge>Hidden</StatusBadge>
}
