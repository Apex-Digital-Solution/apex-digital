"use client"

import { AnimatePresence, motion } from "motion/react"
import { useState, type ReactNode } from "react"
import { cn } from "@/lib/utils"

export interface FilterItem {
  key: string | number
  /** Category keys this item belongs to. */
  groups: string[]
  node: ReactNode
}

const EASE = [0.22, 1, 0.36, 1] as const

/**
 * Pill filter + animated grid. All items are server-rendered (crawlable);
 * filtering only hides/shows them in the browser.
 */
export function FilterGrid({
  items,
  filters,
  allLabel,
  emptyLabel,
  className,
}: {
  items: FilterItem[]
  filters: { key: string; label: string }[]
  allLabel: string
  emptyLabel: string
  className?: string
}) {
  const [active, setActive] = useState<string | null>(null)
  const visible = active ? items.filter((i) => i.groups.includes(active)) : items
  const pills = [{ key: null as string | null, label: allLabel }, ...filters]

  return (
    <div>
      {filters.length > 1 && (
        // Phones: one swipeable row (scrollbar hidden). Larger screens: pills wrap onto new lines.
        <div className="-mx-5 mb-10 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden">
          <div className="flex w-max gap-2 sm:w-auto sm:flex-wrap" role="toolbar">
            {pills.map((p) => (
              <button
                key={p.key ?? "all"}
                type="button"
                aria-pressed={active === p.key}
                onClick={() => setActive(p.key)}
                className={cn(
                  "relative h-10 cursor-pointer rounded-full border px-4 text-[14px] font-semibold whitespace-nowrap transition-colors",
                  active === p.key
                    ? "border-transparent text-white"
                    : "border-hairline bg-surface text-ink-variant hover:border-outline hover:text-ink",
                )}
              >
                {active === p.key && <motion.span layoutId="filter-pill" className="absolute inset-0 rounded-full bg-primary" transition={{ duration: 0.4, ease: EASE }} />}
                <span className="relative">{p.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <motion.ul layout className={className}>
        <AnimatePresence mode="popLayout">
          {visible.map((item) => (
            <motion.li
              key={item.key}
              layout
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.45, ease: EASE }}
            >
              {item.node}
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
      {!visible.length && <p className="py-16 text-center text-body-lg text-ink-muted">{emptyLabel}</p>}
    </div>
  )
}
