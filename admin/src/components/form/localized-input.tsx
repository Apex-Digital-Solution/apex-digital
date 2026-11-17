import { Eye, PencilLine } from "lucide-react"
import { useId, useState } from "react"
import Markdown from "react-markdown"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import type { Localized } from "@/lib/types"
import { cn } from "@/lib/utils"
import { FormField } from "./form-field"

import { emptyLocalized } from "@/lib/localized"

const LANGS = [
  { key: "en" as const, chip: "EN", name: "English" },
  { key: "my" as const, chip: "MM", name: "Myanmar" },
]

function Counter({ length, recommended }: { length: number; recommended: number }) {
  return (
    <span className={cn("text-caption tabular-nums", length > recommended ? "text-caution-strong" : "text-on-surface-muted")}>
      {length}/{recommended}
    </span>
  )
}

/**
 * Bilingual field: English and Myanmar shown together so neither language is forgotten.
 * `markdown` adds an edit/preview toggle; `recommended` shows a soft length counter (SEO).
 */
export function LocalizedInput({
  label,
  value,
  onChange,
  required,
  multiline,
  markdown,
  rows = 3,
  placeholder,
  hint,
  error,
  recommended,
}: {
  label: string
  value: Localized | null | undefined
  onChange(value: Localized): void
  required?: boolean
  multiline?: boolean
  markdown?: boolean
  rows?: number
  placeholder?: string
  hint?: string
  error?: string
  recommended?: number
}) {
  const id = useId()
  const [preview, setPreview] = useState(false)
  const v = value ?? emptyLocalized()
  const set = (lang: "en" | "my", text: string) => onChange({ ...v, [lang]: text })
  const multi = multiline || markdown

  return (
    <FormField
      label={label}
      htmlFor={`${id}-en`}
      required={required}
      hint={hint ?? (markdown ? "Supports Markdown: ## headings, **bold**, - lists, [links](https://…)" : undefined)}
      error={error}
      aside={
        markdown && (
          <button
            type="button"
            onClick={() => setPreview((p) => !p)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-label-sm text-primary hover:bg-primary-container-pale"
          >
            {preview ? <PencilLine className="size-3.5" /> : <Eye className="size-3.5" />}
            {preview ? "Edit" : "Preview"}
          </button>
        )
      }
    >
      <div className="flex flex-col gap-2">
        {LANGS.map(({ key, chip, name }) => {
          const text = v[key] ?? ""
          const chipEl = (
            <span
              className={cn(
                "pointer-events-none absolute left-2 grid h-6 min-w-9 place-items-center rounded-full px-1.5 text-[10px] font-bold tracking-wide",
                key === "en" ? "bg-primary-container-pale text-on-primary-container" : "bg-caution-container-pale text-caution-strong",
                multi ? "top-2.5" : "top-1/2 -translate-y-1/2",
              )}
              title={name}
            >
              {chip}
            </span>
          )
          if (markdown && preview) {
            return (
              <div key={key} className="relative rounded-2xl border border-border bg-surface-dim px-4 pt-10 pb-3">
                {chipEl}
                <div lang={key} className="prose-admin text-body-md">
                  {text ? <Markdown>{text}</Markdown> : <p className="text-on-surface-muted italic">Empty</p>}
                </div>
              </div>
            )
          }
          return (
            <div key={key} className="relative">
              {chipEl}
              {multi ? (
                <Textarea
                  id={`${id}-${key}`}
                  lang={key}
                  rows={markdown ? Math.max(rows, 8) : rows}
                  value={text}
                  placeholder={key === "en" ? placeholder : "မြန်မာဘာသာ (မဖြည့်ပါက English ကို ပြပါမည်)"}
                  onChange={(e) => set(key, e.target.value)}
                  aria-invalid={key === "en" && !!error}
                  aria-label={`${label} (${name})`}
                  className={cn("pt-9 [field-sizing:fixed]", markdown && "font-mono text-[13px] leading-relaxed")}
                />
              ) : (
                <Input
                  id={`${id}-${key}`}
                  lang={key}
                  value={text}
                  placeholder={key === "en" ? placeholder : "မြန်မာဘာသာ"}
                  onChange={(e) => set(key, e.target.value)}
                  aria-invalid={key === "en" && !!error}
                  aria-label={`${label} (${name})`}
                  className="pl-13"
                />
              )}
              {recommended && (
                <span className={cn("absolute right-3", multi ? "bottom-2" : "top-1/2 -translate-y-1/2")}>
                  <Counter length={text.length} recommended={recommended} />
                </span>
              )}
            </div>
          )
        })}
      </div>
    </FormField>
  )
}
