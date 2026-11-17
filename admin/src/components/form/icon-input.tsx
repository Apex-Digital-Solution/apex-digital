import { DynamicIcon, iconNames, type IconName } from "lucide-react/dynamic"
import { useMemo, useState } from "react"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { FormField } from "./form-field"

const SUGGESTED = [
  "globe", "app-window", "smartphone", "pen-tool", "store", "trending-up", "code-2", "rocket", "search", "map",
  "shield-check", "zap", "sparkles", "users", "handshake", "eye", "lock", "life-buoy", "calendar-check",
  "message-circle", "languages", "badge-check", "cloud", "database", "layout-dashboard", "megaphone", "palette",
  "shopping-cart", "cpu", "server", "headphones", "lightbulb", "target", "award", "heart-handshake", "chart-line",
]
const ALL = new Set<string>(iconNames)

/** lucide icon picker with live preview; validated against the installed icon set. */
export function IconInput({
  label = "Icon",
  value,
  onChange,
  hint,
}: {
  label?: string
  value: string | null | undefined
  onChange(value: string | null): void
  hint?: string
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const valid = !!value && ALL.has(value)
  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return SUGGESTED.filter((n) => ALL.has(n))
    return iconNames.filter((n) => n.includes(q)).slice(0, 60)
  }, [query])

  return (
    <FormField label={label} hint={hint ?? "Shown next to this item on the website."} error={value && !valid ? "Unknown icon name" : undefined}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className="flex h-10 w-full cursor-pointer items-center gap-3 rounded-full border border-input bg-card px-4 text-left text-body-md hover:border-outline-variant focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <span className="grid size-7 place-items-center rounded-lg bg-primary-container-pale text-primary">
              {valid ? <DynamicIcon name={value as IconName} className="size-4" /> : <span className="text-caption">?</span>}
            </span>
            <span className={cn("flex-1 truncate", !value && "text-on-surface-muted")}>{value || "Choose an icon"}</span>
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-[min(92vw,360px)] p-3">
          <Input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search 1,500+ icons…" className="mb-3 h-9" />
          <div className="grid max-h-64 grid-cols-6 gap-1.5 overflow-y-auto">
            {results.map((name) => (
              <button
                key={name}
                type="button"
                title={name}
                onClick={() => {
                  onChange(name)
                  setOpen(false)
                }}
                className={cn(
                  "grid aspect-square cursor-pointer place-items-center rounded-lg text-on-surface-variant hover:bg-primary-container-pale hover:text-primary",
                  name === value && "bg-primary text-white hover:bg-primary hover:text-white",
                )}
              >
                <DynamicIcon name={name as IconName} className="size-[18px]" />
              </button>
            ))}
          </div>
          {value && (
            <button type="button" className="mt-3 cursor-pointer text-label-sm text-danger" onClick={() => (onChange(null), setOpen(false))}>
              Remove icon
            </button>
          )}
        </PopoverContent>
      </Popover>
    </FormField>
  )
}
