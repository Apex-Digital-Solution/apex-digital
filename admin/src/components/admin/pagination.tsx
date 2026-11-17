import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react"
import type { PageMeta } from "@/lib/types"
import { cn } from "@/lib/utils"

const btn =
  "grid size-8 cursor-pointer place-items-center rounded-[8px] border border-input bg-surface text-on-surface-variant transition-colors hover:border-outline-variant hover:text-on-surface disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-input focus-visible:ring-3 focus-visible:ring-primary-container-pale focus-visible:outline-none"

/**
 * Table pagination footer (DESIGN.md): outside the table body with a 1px top outline,
 * "Displaying X of Y records" on the left, 32px square controls on the right.
 */
export function Pagination({
  meta,
  shown,
  onPageChange,
  className,
}: {
  meta?: PageMeta
  shown: number
  onPageChange(page: number): void
  className?: string
}) {
  const page = meta?.page ?? 1
  const totalPages = meta?.totalPages ?? 1
  const total = meta?.total ?? 0
  return (
    <div className={cn("flex items-center justify-between gap-3 border-t border-border px-4 py-3 sm:px-5", className)}>
      <p className="text-caption text-on-surface-muted">
        Displaying {shown} of {total} {total === 1 ? "record" : "records"}
      </p>
      <div className="flex items-center gap-1.5">
        <button type="button" className={cn(btn, "hidden sm:grid")} disabled={page <= 1} onClick={() => onPageChange(1)} aria-label="First page">
          <ChevronsLeft className="size-4" />
        </button>
        <button type="button" className={btn} disabled={page <= 1} onClick={() => onPageChange(page - 1)} aria-label="Previous page">
          <ChevronLeft className="size-4" />
        </button>
        <span className="min-w-16 text-center text-label-sm text-on-surface-variant" aria-live="polite">
          {page} of {totalPages}
        </span>
        <button
          type="button"
          className={btn}
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
        >
          <ChevronRight className="size-4" />
        </button>
        <button
          type="button"
          className={cn(btn, "hidden sm:grid")}
          disabled={page >= totalPages}
          onClick={() => onPageChange(totalPages)}
          aria-label="Last page"
        >
          <ChevronsRight className="size-4" />
        </button>
      </div>
    </div>
  )
}
