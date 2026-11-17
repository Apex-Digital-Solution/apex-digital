import { lowerNoun } from "@/lib/format"
import { zodResolver } from "@hookform/resolvers/zod"
import { ExternalLink, Loader2, Save, Trash2 } from "lucide-react"
import { useEffect, useMemo } from "react"
import { FormProvider, useForm } from "react-hook-form"
import { useNavigate, useParams } from "react-router"
import { toast } from "sonner"
import { useAuth } from "@/auth/auth-context"
import { useConfirm } from "@/components/admin/confirm-dialog"
import { ErrorState } from "@/components/admin/data-table"
import { PageHeader } from "@/components/admin/page-header"
import { useUnsavedChangesGuard } from "@/components/admin/use-unsaved-guard"
import { FormSection } from "@/components/form/form-field"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ApiError, errorMessage, WEBSITE_URL } from "@/lib/api"
import { formatDateTime } from "@/lib/format"
import type { EntityRecord } from "@/lib/types"
import { cn } from "@/lib/utils"
import { buildSchema, defaultValues, toPayload, type FormValues } from "./form-model"
import { ResourceField } from "./resource-field"
import { useResourceMutations, useResourceRecord } from "./resource-hooks"
import type { ResourceConfig } from "./types"

function EditorForm({ config, record }: { config: ResourceConfig; record?: EntityRecord }) {
  const navigate = useNavigate()
  const confirm = useConfirm()
  const { can } = useAuth()
  const isCreate = !record
  const readOnly = !can(config.module, isCreate ? "create" : "update")
  const { save, remove } = useResourceMutations(config)
  const schema = useMemo(() => buildSchema(config), [config])
  const methods = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: defaultValues(config, record),
    mode: "onTouched",
  })
  const { handleSubmit, formState, reset, setError } = methods
  const allowNavigation = useUnsavedChangesGuard(formState.isDirty && !save.isPending)

  useEffect(() => {
    if (record) reset(defaultValues(config, record))
  }, [record, config, reset])

  const onSubmit = handleSubmit(
    async (values) => {
      try {
        const saved = await save.mutateAsync({ id: record?.id ?? null, payload: toPayload(config, values, isCreate) })
        reset(defaultValues(config, saved))
        if (isCreate) {
          allowNavigation()
          void navigate(`/content/${config.key}/${saved.id}`, { replace: true })
        }
      } catch (err) {
        if (err instanceof ApiError && err.status === 409 && /slug/i.test(err.message)) {
          setError("slug", { message: "This URL is already used by another item" })
        }
        toast.error(errorMessage(err))
      }
    },
    () => toast.error("Please fix the highlighted fields"),
  )

  const onDelete = async () => {
    if (!record) return
    const ok = await confirm({ title: `Delete “${config.titleOf(record)}”?`, description: "This permanently removes it from the website." })
    if (!ok) return
    await remove.mutateAsync(record.id)
    allowNavigation()
    void navigate(`/content/${config.key}`)
  }

  const path = record ? config.websitePath?.(record) : null
  const main = config.sections.filter((s) => !s.aside)
  const aside = config.sections.filter((s) => s.aside)

  return (
    <FormProvider {...methods}>
      <form onSubmit={onSubmit} noValidate>
        <PageHeader
          back={{ to: `/content/${config.key}`, label: config.title }}
          title={isCreate ? `New ${lowerNoun(config.singular)}` : config.titleOf(record!)}
          description={record ? `Last updated ${formatDateTime(record.updatedAt)}` : config.description}
          actions={
            <>
              {path && record?.isPublished !== false && (
                <Button asChild variant="outline">
                  <a href={`${WEBSITE_URL}/en${path}`} target="_blank" rel="noopener noreferrer">
                    <ExternalLink /> View
                  </a>
                </Button>
              )}
              {record && can(config.module, "delete") && (
                <Button type="button" variant="destructive" onClick={() => void onDelete()}>
                  <Trash2 /> Delete
                </Button>
              )}
              {!readOnly && (
                <Button type="submit" disabled={save.isPending || (!isCreate && !formState.isDirty)} className="hidden sm:inline-flex">
                  {save.isPending ? <Loader2 className="animate-spin" /> : <Save />}
                  {isCreate ? `Create ${lowerNoun(config.singular)}` : "Save changes"}
                </Button>
              )}
            </>
          }
        />

        <fieldset disabled={readOnly} className={cn("grid gap-6", aside.length && "xl:grid-cols-[minmax(0,1fr)_340px]")}>
          <div className="flex min-w-0 flex-col gap-6">
            {main.map((s) => (
              <FormSection key={s.title} title={s.title} description={s.description}>
                <div className={cn("grid gap-5", s.columns === 2 && "sm:grid-cols-2")}>
                  {s.fields.map((f) => (
                    <ResourceField key={f.name} field={f} />
                  ))}
                </div>
              </FormSection>
            ))}
          </div>
          {aside.length > 0 && (
            <div className="flex flex-col gap-6">
              {aside.map((s) => (
                <FormSection key={s.title} title={s.title} description={s.description}>
                  {s.fields.map((f) => (
                    <ResourceField key={f.name} field={f} />
                  ))}
                </FormSection>
              ))}
            </div>
          )}
        </fieldset>

        {/* Mobile sticky save bar */}
        {!readOnly && (
          <div className="sticky bottom-0 z-10 -mx-4 mt-6 border-t border-border bg-surface/95 px-4 py-3 backdrop-blur sm:hidden">
            <Button type="submit" className="w-full" disabled={save.isPending || (!isCreate && !formState.isDirty)}>
              {save.isPending ? <Loader2 className="animate-spin" /> : <Save />}
              {isCreate ? `Create ${lowerNoun(config.singular)}` : "Save changes"}
            </Button>
          </div>
        )}
      </form>
    </FormProvider>
  )
}

export function ResourceEditorPage({ config }: { config: ResourceConfig }) {
  const { id } = useParams()
  const recordId = id && id !== "new" ? Number(id) : null
  const { data, isLoading, error, refetch } = useResourceRecord(config, recordId)

  if (recordId !== null && isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-80 rounded-[20px]" />
      </div>
    )
  }
  if (recordId !== null && error) return <ErrorState message={errorMessage(error)} onRetry={() => void refetch()} />
  return <EditorForm key={recordId ?? "new"} config={config} record={data} />
}
