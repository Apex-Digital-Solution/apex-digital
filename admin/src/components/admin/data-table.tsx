import { AlertTriangle, Inbox } from "lucide-react"
import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export interface Column<T> {
  key: string
  header: ReactNode
  cell(row: T): ReactNode
  className?: string
  /** `primary` = card title on mobile, `meta` = small line under it, `hidden` = desktop only. */
  mobile?: "primary" | "meta" | "hidden" | "trailing"
}

export function EmptyState({
  icon = <Inbox className="size-6" />,
  title,
  description,
  action,
}: {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
      <div className="grid size-12 place-items-center rounded-2xl bg-surface-container text-on-surface-variant">{icon}</div>
      <p className="text-title-md text-on-surface">{title}</p>
      {description && <p className="max-w-sm text-body-md text-on-surface-variant">{description}</p>}
      {action}
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?(): void }) {
  return (
    <EmptyState
      icon={<AlertTriangle className="size-6 text-danger" />}
      title="Couldn’t load this list"
      description={message}
      action={
        onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry}>
            Try again
          </Button>
        )
      }
    />
  )
}

/**
 * Responsive data table: a real table from `md`, stacked cards below it.
 * Rows are clickable when `onRowClick` is given (keyboard accessible).
 */
export function DataTable<T extends { id: number | string }>({
  columns,
  rows,
  loading,
  error,
  onRetry,
  onRowClick,
  empty,
  skeletonRows = 6,
}: {
  columns: Column<T>[]
  rows: T[] | undefined
  loading?: boolean
  error?: string | null
  onRetry?(): void
  onRowClick?(row: T): void
  empty?: ReactNode
  skeletonRows?: number
}) {
  if (error) return <ErrorState message={error} onRetry={onRetry} />
  if (!loading && rows && rows.length === 0) return <>{empty ?? <EmptyState title="Nothing here yet" />}</>

  const primary = columns.find((c) => c.mobile === "primary") ?? columns[0]!
  const metas = columns.filter((c) => c.mobile === "meta")
  const trailing = columns.filter((c) => c.mobile === "trailing")

  const clickable = (row: T) =>
    onRowClick
      ? {
          role: "button" as const,
          tabIndex: 0,
          onClick: () => onRowClick(row),
          onKeyDown: (e: React.KeyboardEvent) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault()
              onRowClick(row)
            }
          },
        }
      : {}

  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full table-fixed text-left text-body-md">
          <thead>
            <tr className="border-b border-border bg-surface-dim/60">
              {columns.map((c) => (
                <th key={c.key} scope="col" className={cn("h-11 px-5 text-label-sm font-semibold whitespace-nowrap text-on-surface-variant", c.className)}>
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: skeletonRows }, (_, i) => (
                  <tr key={i} className="border-b border-border last:border-0">
                    {columns.map((c) => (
                      <td key={c.key} className="px-5 py-4">
                        <Skeleton className="h-4 w-full max-w-40" />
                      </td>
                    ))}
                  </tr>
                ))
              : rows?.map((row) => (
                  <tr
                    key={row.id}
                    {...clickable(row)}
                    className={cn(
                      "border-b border-border transition-colors last:border-0",
                      onRowClick && "cursor-pointer hover:bg-primary-container-pale/40 focus-visible:bg-primary-container-pale/60 focus-visible:outline-none",
                    )}
                  >
                    {columns.map((c) => (
                      <td key={c.key} className={cn("px-5 py-3.5 align-middle", c.className)}>
                        {c.cell(row)}
                      </td>
                    ))}
                  </tr>
                ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <ul className="divide-y divide-border md:hidden">
        {loading
          ? Array.from({ length: 4 }, (_, i) => (
              <li key={i} className="flex flex-col gap-2 px-4 py-4">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-1/3" />
              </li>
            ))
          : rows?.map((row) => (
              <li
                key={row.id}
                {...clickable(row)}
                className={cn("flex items-center gap-3 px-4 py-3.5", onRowClick && "cursor-pointer active:bg-surface-container")}
              >
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <div className="min-w-0">{primary.cell(row)}</div>
                  {metas.length > 0 && (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-body-sm text-on-surface-variant">
                      {metas.map((m) => (
                        <span key={m.key}>{m.cell(row)}</span>
                      ))}
                    </div>
                  )}
                </div>
                {trailing.map((t) => (
                  <div key={t.key} className="shrink-0">
                    {t.cell(row)}
                  </div>
                ))}
              </li>
            ))}
      </ul>
    </>
  )
}
