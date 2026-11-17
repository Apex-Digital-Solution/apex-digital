import { useQuery } from "@tanstack/react-query"
import { Wand2 } from "lucide-react"
import { Controller, useFormContext, useWatch } from "react-hook-form"
import { FormField } from "@/components/form/form-field"
import { IconInput } from "@/components/form/icon-input"
import { LocalizedListInput, TagInput } from "@/components/form/list-inputs"
import { LocalizedInput } from "@/components/form/localized-input"
import { SectionItemsInput, type SectionItem } from "@/components/form/section-items-input"
import { MediaInput } from "@/components/media/media-picker"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { apiData } from "@/lib/api"
import type { Localized } from "@/lib/types"
import { cn } from "@/lib/utils"
import { slugify, type FormValues } from "./form-model"
import type { FieldDef } from "./types"

const NONE = "__none__"

function AsyncSelect({ field, value, onChange, error }: { field: Extract<FieldDef, { kind: "select" }>; value: string; onChange(v: string): void; error?: string }) {
  const source = field.source
  const { data, isLoading } = useQuery({
    queryKey: [source?.queryKey ?? `static:${field.name}`, "options"],
    queryFn: () => apiData<Record<string, unknown>[]>(source!.path),
    enabled: !!source,
    staleTime: 60_000,
  })
  const options = source ? (data ?? []).map((r) => ({ value: source.value(r), label: source.label(r) })) : (field.options ?? [])
  return (
    <FormField label={field.label} hint={field.hint} error={error} required={field.required}>
      <Select value={value || NONE} onValueChange={(v) => onChange(v === NONE ? "" : v)} disabled={isLoading}>
        <SelectTrigger className="w-full" aria-label={field.label}>
          <SelectValue placeholder={field.placeholder ?? "Select…"} />
        </SelectTrigger>
        <SelectContent>
          {!field.required && <SelectItem value={NONE}>{field.placeholder ?? "None"}</SelectItem>}
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FormField>
  )
}

function SlugField({ field }: { field: Extract<FieldDef, { kind: "slug" }> }) {
  const { register, setValue, formState } = useFormContext<FormValues>()
  const source = useWatch({ name: field.source }) as Localized | undefined
  const value = useWatch({ name: field.name }) as string
  const error = formState.errors[field.name]?.message as string | undefined
  const suggestion = slugify(source?.en ?? "")
  return (
    <FormField
      label={field.label}
      htmlFor={field.name}
      error={error}
      hint={field.hint ?? "Leave empty to generate it from the English title. Changing it breaks old links."}
      aside={
        suggestion &&
        suggestion !== value && (
          <button
            type="button"
            onClick={() => setValue(field.name, suggestion, { shouldDirty: true, shouldValidate: true })}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 text-label-sm text-primary hover:bg-primary-container-pale"
          >
            <Wand2 className="size-3.5" /> Use title
          </button>
        )
      }
    >
      <div className="flex h-10 items-center rounded-full border border-input bg-card pl-4 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
        <span className="shrink-0 text-body-md text-on-surface-muted">{field.prefix}</span>
        <input
          id={field.name}
          {...register(field.name)}
          placeholder={suggestion || "url-friendly-name"}
          className="h-full min-w-0 flex-1 bg-transparent pr-4 text-body-md outline-none placeholder:text-on-surface-muted"
          aria-invalid={!!error}
        />
      </div>
    </FormField>
  )
}

/** Renders one configured field bound to react-hook-form. */
export function ResourceField({ field }: { field: FieldDef }) {
  const { control, register, formState } = useFormContext<FormValues>()
  const errorOf = (name: string) => {
    const e = formState.errors[name] as { message?: string; en?: { message?: string } } | undefined
    return e?.message ?? e?.en?.message
  }
  const error = errorOf(field.name)
  const span = cn(field.full && "sm:col-span-2")

  switch (field.kind) {
    case "localized":
      return (
        <div className={span}>
          <Controller
            control={control}
            name={field.name}
            render={({ field: f }) => (
              <LocalizedInput
                label={field.label}
                value={f.value as Localized}
                onChange={f.onChange}
                required={field.required}
                multiline={field.multiline}
                markdown={field.markdown}
                rows={field.rows}
                hint={field.hint}
                recommended={field.recommended}
                placeholder={field.placeholder}
                error={error}
              />
            )}
          />
        </div>
      )
    case "text":
      return (
        <FormField label={field.label} htmlFor={field.name} hint={field.hint} error={error} required={field.required} className={span}>
          <Input id={field.name} type={field.inputType === "email" ? "email" : "text"} inputMode={field.inputType === "url" ? "url" : undefined} placeholder={field.placeholder} aria-invalid={!!error} {...register(field.name)} />
        </FormField>
      )
    case "number":
      return (
        <FormField label={field.label} htmlFor={field.name} hint={field.hint} error={error} required={field.required} className={span}>
          <Input id={field.name} type="number" inputMode="numeric" min={field.min} max={field.max} placeholder={field.placeholder} aria-invalid={!!error} {...register(field.name)} />
        </FormField>
      )
    case "slug":
      return (
        <div className={span}>
          <SlugField field={field} />
        </div>
      )
    case "icon":
      return (
        <div className={span}>
          <Controller control={control} name={field.name} render={({ field: f }) => <IconInput label={field.label} value={f.value as string} onChange={(v) => f.onChange(v ?? "")} hint={field.hint} />} />
        </div>
      )
    case "media":
      return (
        <div className={span}>
          <Controller control={control} name={field.name} render={({ field: f }) => <MediaInput label={field.label} value={f.value as never} onChange={f.onChange} hint={field.hint} aspect={field.aspect} />} />
        </div>
      )
    case "switch":
      return (
        <Controller
          control={control}
          name={field.name}
          render={({ field: f }) => (
            <label className={cn("flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-border bg-surface-dim/50 px-4 py-3", span)}>
              <span>
                <span className="block text-label-md text-on-surface">{field.label}</span>
                {field.hint && <span className="mt-0.5 block text-body-sm text-on-surface-variant">{field.hint}</span>}
              </span>
              <Switch checked={!!f.value} onCheckedChange={f.onChange} aria-label={field.label} />
            </label>
          )}
        />
      )
    case "localizedList":
      return (
        <div className={span}>
          <Controller control={control} name={field.name} render={({ field: f }) => <LocalizedListInput label={field.label} value={f.value as Localized[]} onChange={f.onChange} itemLabel={field.itemLabel} hint={field.hint} max={field.max} />} />
        </div>
      )
    case "tags":
      return (
        <div className={span}>
          <Controller control={control} name={field.name} render={({ field: f }) => <TagInput label={field.label} value={f.value as string[]} onChange={f.onChange} hint={field.hint} max={field.max} placeholder={field.placeholder} />} />
        </div>
      )
    case "select":
      return (
        <div className={span}>
          <Controller control={control} name={field.name} render={({ field: f }) => <AsyncSelect field={field} value={f.value as string} onChange={f.onChange} error={error} />} />
        </div>
      )
    case "color":
      return (
        <Controller
          control={control}
          name={field.name}
          render={({ field: f }) => (
            <FormField label={field.label} htmlFor={field.name} hint={field.hint} error={error} className={span}>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={(f.value as string) || "#0066CC"}
                  onChange={(e) => f.onChange(e.target.value.toUpperCase())}
                  className="size-10 cursor-pointer rounded-full border border-input bg-card p-1 [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0"
                  aria-label={`${field.label} picker`}
                />
                <Input id={field.name} value={f.value as string} onChange={(e) => f.onChange(e.target.value)} className="max-w-40 font-mono uppercase" aria-invalid={!!error} />
              </div>
            </FormField>
          )}
        />
      )
    case "sectionItems":
      return (
        <div className={span}>
          <Controller
            control={control}
            name={field.name}
            render={({ field: f }) => <SectionItemsInput label={field.label} value={f.value as SectionItem[]} onChange={f.onChange} hint={field.hint} max={field.max} />}
          />
        </div>
      )
    case "datetime":
      return (
        <FormField label={field.label} htmlFor={field.name} hint={field.hint} error={error} className={span}>
          <Input id={field.name} type="datetime-local" {...register(field.name)} />
        </FormField>
      )
  }
}
