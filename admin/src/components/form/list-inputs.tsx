import { ArrowDown, ArrowUp, Plus, Trash2, X } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { Localized } from "@/lib/types"
import { FormField } from "./form-field"

const move = <T,>(list: T[], from: number, to: number) => {
  const next = [...list]
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item!)
  return next
}

/** Ordered list of bilingual bullet points (features, deliverables, highlights). */
export function LocalizedListInput({
  label,
  value,
  onChange,
  itemLabel = "item",
  hint,
  max = 20,
}: {
  label: string
  value: Localized[] | null | undefined
  onChange(value: Localized[]): void
  itemLabel?: string
  hint?: string
  max?: number
}) {
  const list = value ?? []
  const update = (i: number, patch: Partial<Localized>) => onChange(list.map((it, idx) => (idx === i ? { ...it, ...patch } : it)))

  return (
    <FormField label={label} hint={hint}>
      <div className="@container flex flex-col gap-2.5">
        {list.map((item, i) => (
          <div key={i} className="flex items-start gap-2 rounded-2xl border border-border bg-surface-dim/60 p-2.5">
            <span className="mt-2.5 w-5 text-center text-label-sm text-on-surface-muted">{i + 1}</span>
            <div className="grid min-w-0 flex-1 gap-2 @lg:grid-cols-2">
              <Input value={item.en} onChange={(e) => update(i, { en: e.target.value })} placeholder="English" aria-label={`${itemLabel} ${i + 1} English`} />
              <Input lang="my" value={item.my} onChange={(e) => update(i, { my: e.target.value })} placeholder="မြန်မာ" aria-label={`${itemLabel} ${i + 1} Myanmar`} />
            </div>
            <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
              <Button type="button" variant="ghost" size="icon-sm" disabled={i === 0} onClick={() => onChange(move(list, i, i - 1))} aria-label="Move up">
                <ArrowUp />
              </Button>
              <Button type="button" variant="ghost" size="icon-sm" disabled={i === list.length - 1} onClick={() => onChange(move(list, i, i + 1))} aria-label="Move down">
                <ArrowDown />
              </Button>
              <Button type="button" variant="ghost" size="icon-sm" className="text-danger hover:bg-danger-container-pale hover:text-danger" onClick={() => onChange(list.filter((_, idx) => idx !== i))} aria-label="Remove">
                <Trash2 />
              </Button>
            </div>
          </div>
        ))}
        {list.length < max && (
          <Button type="button" variant="outline" size="sm" className="self-start" onClick={() => onChange([...list, { en: "", my: "" }])}>
            <Plus /> Add {itemLabel}
          </Button>
        )}
      </div>
    </FormField>
  )
}

/** Free-form tags (tech stack, blog tags). Enter or comma adds a tag. */
export function TagInput({
  label,
  value,
  onChange,
  placeholder = "Type and press Enter",
  hint,
  max = 30,
}: {
  label: string
  value: string[] | null | undefined
  onChange(value: string[]): void
  placeholder?: string
  hint?: string
  max?: number
}) {
  const [draft, setDraft] = useState("")
  const tags = value ?? []
  const add = () => {
    const t = draft.trim().replace(/,$/, "")
    if (t && !tags.includes(t) && tags.length < max) onChange([...tags, t])
    setDraft("")
  }
  return (
    <FormField label={label} hint={hint}>
      <div className="flex min-h-10 flex-wrap items-center gap-1.5 rounded-[20px] border border-input bg-card px-2 py-1.5 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
        {tags.map((t) => (
          <span key={t} className="inline-flex h-7 items-center gap-1 rounded-full bg-primary-container-pale pr-1 pl-3 text-label-sm text-on-primary-container">
            {t}
            <button type="button" onClick={() => onChange(tags.filter((x) => x !== t))} className="grid size-5 cursor-pointer place-items-center rounded-full hover:bg-primary-container" aria-label={`Remove ${t}`}>
              <X className="size-3" />
            </button>
          </span>
        ))}
        <input
          value={draft}
          onChange={(e) => (e.target.value.endsWith(",") ? (setDraft(e.target.value), setTimeout(add)) : setDraft(e.target.value))}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              add()
            }
            if (e.key === "Backspace" && !draft && tags.length) onChange(tags.slice(0, -1))
          }}
          onBlur={add}
          placeholder={tags.length ? "" : placeholder}
          aria-label={label}
          className="h-7 min-w-28 flex-1 bg-transparent px-2 text-body-md outline-none placeholder:text-on-surface-muted"
        />
      </div>
    </FormField>
  )
}
