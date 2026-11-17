import { DynamicIcon, iconNames, type IconName } from "lucide-react/dynamic"
import type { ReactNode } from "react"

const ICONS = new Set<string>(iconNames)

/** Thumbnail / icon + title + subtitle cell used by collection tables. */
export function TitleCell({ title, subtitle, image, icon, round }: { title: string; subtitle?: ReactNode; image?: string; icon?: string | null; round?: boolean }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      {image ? (
        <img src={image} alt="" loading="lazy" className={`size-10 shrink-0 border border-border bg-surface-dim object-cover ${round ? "rounded-full" : "rounded-lg"}`} />
      ) : icon !== undefined ? (
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary-container-pale text-primary">
          {icon && ICONS.has(icon) ? <DynamicIcon name={icon as IconName} className="size-[18px]" /> : <span className="text-caption">—</span>}
        </span>
      ) : null}
      <div className="min-w-0">
        <p className="truncate text-label-md text-on-surface">{title || "Untitled"}</p>
        {subtitle && <p className="truncate text-body-sm text-on-surface-muted">{subtitle}</p>}
      </div>
    </div>
  )
}
