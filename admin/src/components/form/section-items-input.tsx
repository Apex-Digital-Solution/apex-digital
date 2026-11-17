import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { Localized } from "@/lib/types"
import { FormField } from "./form-field"
import { IconInput } from "./icon-input"
import { emptyLocalized } from "@/lib/localized"
import { LocalizedInput } from "./localized-input"

export interface SectionItem {
  title?: Localized
  description?: Localized
  icon?: string | null
  value?: string | null
  url?: string | null
}

/** Repeatable cards for a page section (values, principles, hero badges…). */
export function SectionItemsInput({
  label,
  value,
  onChange,
  hint,
  max = 30,
}: {
  label: string
  value: SectionItem[] | null | undefined
  onChange(value: SectionItem[]): void
  hint?: string
  max?: number
}) {
  const items = value ?? []
  const update = (i: number, patch: Partial<SectionItem>) => onChange(items.map((it, idx) => (idx === i ? { ...it, ...patch } : it)))
  const move = (from: number, to: number) => {
    const next = [...items]
    const [it] = next.splice(from, 1)
    next.splice(to, 0, it!)
    onChange(next)
  }

  return (
    <FormField label={label} hint={hint}>
      <div className="@container flex flex-col gap-3">
        {items.map((item, i) => (
          <div key={i} className="rounded-2xl border border-border bg-surface-dim/50 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-label-sm text-on-surface-variant">Item {i + 1}</span>
              <div className="flex gap-1">
                <Button type="button" variant="ghost" size="icon-sm" disabled={i === 0} onClick={() => move(i, i - 1)} aria-label="Move up">
                  <ArrowUp />
                </Button>
                <Button type="button" variant="ghost" size="icon-sm" disabled={i === items.length - 1} onClick={() => move(i, i + 1)} aria-label="Move down">
                  <ArrowDown />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="text-danger hover:bg-danger-container-pale hover:text-danger"
                  onClick={() => onChange(items.filter((_, idx) => idx !== i))}
                  aria-label={`Remove item ${i + 1}`}
                >
                  <Trash2 />
                </Button>
              </div>
            </div>
            <div className="grid gap-4 @lg:grid-cols-2">
              <div className="@lg:col-span-2">
                <LocalizedInput label="Title" value={item.title} onChange={(v) => update(i, { title: v })} />
              </div>
              <div className="@lg:col-span-2">
                <LocalizedInput label="Description" value={item.description} onChange={(v) => update(i, { description: v })} multiline rows={2} />
              </div>
              <IconInput value={item.icon} onChange={(v) => update(i, { icon: v })} hint="Optional" />
              <FormField label="Value / badge" hint="Optional, e.g. “120+”">
                <Input value={item.value ?? ""} onChange={(e) => update(i, { value: e.target.value })} />
              </FormField>
              <FormField label="Link" hint="Optional: /about, #start-project or https://…" className="@lg:col-span-2">
                <Input value={item.url ?? ""} onChange={(e) => update(i, { url: e.target.value })} />
              </FormField>
            </div>
          </div>
        ))}
        {items.length < max && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="self-start"
            onClick={() => onChange([...items, { title: emptyLocalized(), description: emptyLocalized(), icon: null, value: "", url: "" }])}
          >
            <Plus /> Add item
          </Button>
        )}
      </div>
    </FormField>
  )
}
