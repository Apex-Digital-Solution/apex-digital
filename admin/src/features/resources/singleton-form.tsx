import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, Save } from "lucide-react"
import { useEffect, useMemo, useState, type ReactNode } from "react"
import { FormProvider, useForm, useWatch, type Control } from "react-hook-form"
import { toast } from "sonner"
import { PageHeader } from "@/components/admin/page-header"
import { NavigationGuard } from "@/components/admin/use-unsaved-guard"
import { FormSection } from "@/components/form/form-field"
import { Button } from "@/components/ui/button"
import { errorMessage } from "@/lib/api"
import type { EntityRecord } from "@/lib/types"
import { cn } from "@/lib/utils"
import { buildSchema, defaultValues, toPayload, type FormSource, type FormValues } from "./form-model"
import { ResourceField } from "./resource-field"

function WatchedExtra({ control, render }: { control: Control<FormValues>; render(values: FormValues): ReactNode }) {
  const values = useWatch({ control }) as FormValues
  return <>{render(values)}</>
}

interface Props {
  source: FormSource
  record: EntityRecord
  onSave(payload: Record<string, unknown>): Promise<EntityRecord>
  readOnly?: boolean
  successMessage?: string
  /** `page`: full screen with header + side column. `inline`: fields + footer button only. */
  mode?: "page" | "inline"
  title?: ReactNode
  description?: ReactNode
  back?: { to: string; label: string }
  headerActions?: ReactNode
  /** Extra content under the main column (e.g. a search preview). */
  renderExtra?(values: FormValues): ReactNode
}

/** Edit form for a single existing record (site settings, contact info, a page section…). */
export function SingletonForm({
  source,
  record,
  onSave,
  readOnly,
  successMessage = "Changes saved",
  mode = "page",
  title,
  description,
  back,
  headerActions,
  renderExtra,
}: Props) {
  const schema = useMemo(() => buildSchema(source), [source])
  const [saving, setSaving] = useState(false)
  const methods = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: defaultValues(source, record), mode: "onTouched" })
  const { handleSubmit, reset, formState, control } = methods

  useEffect(() => reset(defaultValues(source, record)), [record, source, reset])

  const onSubmit = handleSubmit(
    async (values) => {
      setSaving(true)
      try {
        const saved = await onSave(toPayload(source, values, false))
        reset(defaultValues(source, saved))
        toast.success(successMessage)
      } catch (err) {
        toast.error(errorMessage(err))
      } finally {
        setSaving(false)
      }
    },
    () => toast.error("Please fix the highlighted fields"),
  )

  const saveButton = (className?: string) =>
    !readOnly && (
      <Button type="submit" disabled={saving || !formState.isDirty} className={className}>
        {saving ? <Loader2 className="animate-spin" /> : <Save />}
        Save changes
      </Button>
    )

  const sections = (aside: boolean) =>
    source.sections
      .filter((s) => !!s.aside === aside)
      .map((s) => (
        <FormSection key={s.title} title={s.title} description={s.description}>
          <div className={cn("grid gap-5", s.columns === 2 && "sm:grid-cols-2")}>
            {s.fields.map((f) => (
              <ResourceField key={f.name} field={f} />
            ))}
          </div>
        </FormSection>
      ))

  if (mode === "inline") {
    return (
      <FormProvider {...methods}>
        <form onSubmit={onSubmit} noValidate>
          <fieldset disabled={readOnly} className="grid gap-5">
            {source.sections.flatMap((s) => s.fields).map((f) => (
              <ResourceField key={f.name} field={f} />
            ))}
          </fieldset>
          {renderExtra && <WatchedExtra control={control} render={renderExtra} />}
          {!readOnly && (
            <div className="mt-6 flex items-center justify-end gap-3 border-t border-border pt-4">
              {formState.isDirty && <span className="text-body-sm text-caution-strong">Unsaved changes</span>}
              <Button type="button" variant="outline" disabled={!formState.isDirty || saving} onClick={() => reset()}>
                Discard
              </Button>
              {saveButton()}
            </div>
          )}
        </form>
      </FormProvider>
    )
  }

  const hasAside = source.sections.some((s) => s.aside)
  return (
    <FormProvider {...methods}>
      <form onSubmit={onSubmit} noValidate>
        <NavigationGuard dirty={formState.isDirty && !saving} />
        <PageHeader
          title={title}
          description={description}
          back={back}
          actions={
            <>
              {headerActions}
              {saveButton("hidden sm:inline-flex")}
            </>
          }
        />
        <fieldset disabled={readOnly} className={cn("grid gap-6", hasAside && "xl:grid-cols-[minmax(0,1fr)_360px]")}>
          <div className="flex min-w-0 flex-col gap-6">
            {sections(false)}
            {renderExtra && <WatchedExtra control={control} render={renderExtra} />}
          </div>
          {hasAside && <div className="flex flex-col gap-6">{sections(true)}</div>}
        </fieldset>
        {!readOnly && (
          <div className="sticky bottom-0 z-10 -mx-4 mt-6 border-t border-border bg-surface/95 px-4 py-3 backdrop-blur sm:hidden">
            {saveButton("w-full")}
          </div>
        )}
      </form>
    </FormProvider>
  )
}
