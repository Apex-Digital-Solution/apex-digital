import { Search, X } from "lucide-react"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { modKey } from "@/lib/format"
import { cn } from "@/lib/utils"

/**
 * `SearchInput` — 38px pill with a leading magnifier, debounced server-side search and
 * the platform ⌘F / Ctrl+F shortcut that focuses and selects the current query.
 */
export function SearchInput({
  value,
  onChange,
  placeholder = "Search…",
  debounce = 350,
  shortcut = true,
  trailing,
  className,
}: {
  value: string
  onChange(value: string): void
  placeholder?: string
  debounce?: number
  shortcut?: boolean
  trailing?: ReactNode
  className?: string
}) {
  const ref = useRef<HTMLInputElement>(null)
  const [draft, setDraft] = useState(value)
  const [synced, setSynced] = useState(value)
  if (value !== synced) {
    // external change (e.g. URL navigation): adopt it
    setSynced(value)
    setDraft(value)
  }

  useEffect(() => {
    if (draft === value) return
    const t = setTimeout(() => onChange(draft.trim()), debounce)
    return () => clearTimeout(t)
  }, [draft, value, debounce, onChange])

  useEffect(() => {
    if (!shortcut) return
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "f") {
        e.preventDefault()
        ref.current?.focus()
        ref.current?.select()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [shortcut])

  return (
    <div
      className={cn(
        "flex h-[38px] w-full items-center gap-2 rounded-full border border-input bg-surface pr-2 pl-3.5 transition-colors focus-within:border-primary focus-within:ring-3 focus-within:ring-primary-container-pale sm:w-80",
        className,
      )}
    >
      <Search className="size-4 shrink-0 text-on-surface-muted" aria-hidden />
      <input
        ref={ref}
        type="search"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") onChange(draft.trim())
          if (e.key === "Escape" && draft) setDraft("")
        }}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-full min-w-0 flex-1 bg-transparent text-body-md outline-none placeholder:text-on-surface-muted [&::-webkit-search-cancel-button]:hidden"
      />
      {draft ? (
        <button
          type="button"
          onClick={() => {
            setDraft("")
            onChange("")
          }}
          className="grid size-6 cursor-pointer place-items-center rounded-full text-on-surface-muted hover:bg-surface-container hover:text-on-surface"
          aria-label="Clear search"
        >
          <X className="size-3.5" />
        </button>
      ) : (
        shortcut && (
          <kbd className="hidden rounded-md border border-border bg-surface-container px-1.5 py-0.5 text-[10px] font-semibold text-on-surface-variant sm:inline">
            {modKey}F
          </kbd>
        )
      )}
      {trailing}
    </div>
  )
}
