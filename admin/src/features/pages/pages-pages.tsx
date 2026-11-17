import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ChevronRight, ExternalLink, EyeOff, LayoutTemplate, Search } from "lucide-react"
import { useState } from "react"
import { Link, useParams } from "react-router"
import { useAuth } from "@/auth/auth-context"
import { ErrorState } from "@/components/admin/data-table"
import { PageHeader } from "@/components/admin/page-header"
import { StatusBadge } from "@/components/admin/status-badge"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { apiData, errorMessage, WEBSITE_URL } from "@/lib/api"
import { formatDateTime } from "@/lib/format"
import type { EntityRecord, Localized, Media } from "@/lib/types"
import type { FieldDef } from "../resources/types"
import type { FormSource } from "../resources/form-model"
import { SingletonForm } from "../resources/singleton-form"
import { SearchPreview } from "./search-preview"

interface PageRow extends EntityRecord {
  key: string
  navLabel: Localized
  seoTitle: Localized
  seoDescription: Localized
  ogImage: Media | null
  showInNav: boolean
  _count?: { sections: number }
  sections?: SectionRow[]
}

interface SectionRow extends EntityRecord {
  key: string
  name: string
  isVisible: boolean
}

const pathOf = (key: string) => (key === "home" ? "/" : `/${key}`)
const LINK = /^(\/[^\s]*|#[\w-]+|https?:\/\/[^\s]+|mailto:[^\s]+|tel:[+\d\s-]+)$/
const LINK_HINT = "A page path (/contact), #start-project for the Messenger button, or a full https:// URL."

const SEO_FORM: FormSource = {
  sections: [
    {
      title: "SEO",
      fields: [
        { kind: "localized", name: "navLabel", label: "Menu label", required: true },
        { kind: "localized", name: "seoTitle", label: "SEO title", required: true, recommended: 60, hint: "Shown as the blue link in Google. Keep it under ~60 characters." },
        { kind: "localized", name: "seoDescription", label: "Meta description", required: true, multiline: true, rows: 3, recommended: 155 },
        { kind: "media", name: "ogImageId", relation: "ogImage", label: "Social share image", aspect: "wide", hint: "Optional. Falls back to the site default." },
        { kind: "switch", name: "showInNav", label: "Show in main menu", defaultValue: true },
      ],
    },
  ],
}

/** Every editable section field; only the ones a section actually uses are shown. */
const SECTION_FIELDS: FieldDef[] = [
  { kind: "switch", name: "isVisible", label: "Visible on the page", defaultValue: true },
  { kind: "localized", name: "eyebrow", label: "Eyebrow", hint: "Small label above the title." },
  { kind: "localized", name: "title", label: "Title", multiline: true, rows: 2 },
  { kind: "localized", name: "subtitle", label: "Subtitle", multiline: true, rows: 3 },
  { kind: "localized", name: "body", label: "Body", markdown: true, rows: 10 },
  { kind: "localized", name: "ctaLabel", label: "Primary button label" },
  { kind: "text", name: "ctaUrl", label: "Primary button link", hint: LINK_HINT, pattern: LINK, patternMessage: "Enter /path, #anchor, https://, mailto: or tel:" },
  { kind: "localized", name: "secondaryCtaLabel", label: "Secondary button label" },
  { kind: "text", name: "secondaryCtaUrl", label: "Secondary button link", hint: LINK_HINT, pattern: LINK, patternMessage: "Enter /path, #anchor, https://, mailto: or tel:" },
  { kind: "sectionItems", name: "items", label: "Items" },
  { kind: "media", name: "imageId", relation: "image", label: "Image", aspect: "video" },
]

function sectionForm(section: SectionRow): FormSource {
  const always = new Set(["isVisible", "title"])
  const fields = SECTION_FIELDS.filter((f) => {
    if (always.has(f.name)) return true
    if (f.kind === "media") return section[f.relation] != null
    return section[f.name] != null
  })
  return { sections: [{ title: section.name, fields }] }
}

export function PagesListPage() {
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ["pages"], queryFn: () => apiData<PageRow[]>("/admin/pages") })
  return (
    <>
      <PageHeader title="Pages & SEO" description="Edit the text of every page section and how each page appears in Google and social shares." />
      {error ? (
        <ErrorState message={errorMessage(error)} onRetry={() => void refetch()} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {isLoading
            ? Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-44 rounded-[20px]" />)
            : data?.map((page) => (
                <Link
                  key={page.key}
                  to={`/pages/${page.key}`}
                  className="group flex flex-col rounded-[20px] border border-border bg-card p-5 transition hover:-translate-y-0.5 hover:border-primary-container-strong hover:shadow-[0_12px_30px_-18px_rgba(0,102,204,0.45)] focus-visible:ring-3 focus-visible:ring-primary-container-pale focus-visible:outline-none"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-title-md text-on-surface">{page.navLabel.en}</p>
                      <p className="text-body-sm text-on-surface-muted">{pathOf(page.key)}</p>
                    </div>
                    {page.showInNav ? <StatusBadge tone="primary">In menu</StatusBadge> : <StatusBadge>Not in menu</StatusBadge>}
                  </div>
                  <div className="mt-4 flex-1 rounded-xl bg-surface-dim p-3">
                    <p className="flex items-center gap-1.5 text-caption text-on-surface-muted">
                      <Search className="size-3" /> Google title
                    </p>
                    <p className="mt-1 line-clamp-2 text-label-md text-primary">{page.seoTitle.en}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-body-sm text-on-surface-variant">
                    <span className="inline-flex items-center gap-1.5">
                      <LayoutTemplate className="size-4" /> {page._count?.sections ?? 0} sections
                    </span>
                    <ChevronRight className="size-4 text-on-surface-muted transition group-hover:translate-x-0.5 group-hover:text-primary" />
                  </div>
                </Link>
              ))}
        </div>
      )}
    </>
  )
}

export function PageEditorPage() {
  const { key = "" } = useParams()
  const { can } = useAuth()
  const qc = useQueryClient()
  const readOnly = !can("pages", "update")
  const { data: page, isLoading, error, refetch } = useQuery({ queryKey: ["pages", key], queryFn: () => apiData<PageRow>(`/admin/pages/${key}`) })

  const saveSeo = useMutation({
    mutationFn: (payload: Record<string, unknown>) => apiData<PageRow>(`/admin/pages/${key}`, { method: "PATCH", body: payload }),
    onSuccess: (data) => {
      qc.setQueryData(["pages", key], data)
      void qc.invalidateQueries({ queryKey: ["pages"], exact: true })
    },
  })
  const saveSection = useMutation({
    mutationFn: ({ sectionKey, payload }: { sectionKey: string; payload: Record<string, unknown> }) =>
      apiData<SectionRow>(`/admin/pages/${key}/sections/${sectionKey}`, { method: "PATCH", body: payload }),
    onSuccess: (section) => {
      qc.setQueryData<PageRow>(["pages", key], (old) => old && { ...old, sections: old.sections?.map((s) => (s.key === section.key ? section : s)) })
    },
  })

  // Decide each section's visible fields once, so clearing a field doesn't make it vanish after saving.
  const [forms, setForms] = useState<Record<string, FormSource>>({})
  const missing = page?.sections?.filter((s) => !forms[s.key]) ?? []
  if (missing.length) setForms((f) => ({ ...f, ...Object.fromEntries(missing.map((s) => [s.key, sectionForm(s)])) }))

  if (isLoading) return <Skeleton className="h-96 rounded-[20px]" />
  if (error || !page) return <ErrorState message={errorMessage(error)} onRetry={() => void refetch()} />

  const path = pathOf(page.key)
  return (
    <>
      <PageHeader
        back={{ to: "/pages", label: "Pages & SEO" }}
        title={page.navLabel.en}
        description={`${path} · last updated ${formatDateTime(page.updatedAt)}`}
        actions={
          <Button asChild variant="outline">
            <a href={`${WEBSITE_URL}/en${path === "/" ? "" : path}`} target="_blank" rel="noopener noreferrer">
              <ExternalLink /> View page
            </a>
          </Button>
        }
      />
      <Tabs defaultValue="content">
        <TabsList className="mb-5">
          <TabsTrigger value="content">Content sections</TabsTrigger>
          <TabsTrigger value="seo">SEO & menu</TabsTrigger>
        </TabsList>

        <TabsContent value="content">
          <Accordion type="multiple" defaultValue={[page.sections?.[0]?.key ?? ""]} className="flex flex-col gap-3">
            {page.sections?.map((section) => (
              <AccordionItem key={section.key} value={section.key} className="overflow-hidden rounded-[20px] border border-border bg-card last:border-b">
                <AccordionTrigger className="px-5 py-4 hover:no-underline sm:px-6">
                  <span className="flex flex-1 items-center gap-3 text-left">
                    <span className="text-title-md">{section.name}</span>
                    {!section.isVisible && (
                      <StatusBadge>
                        <EyeOff className="size-3" /> Hidden
                      </StatusBadge>
                    )}
                  </span>
                </AccordionTrigger>
                <AccordionContent className="border-t border-border px-5 pt-5 pb-5 sm:px-6">
                  <SingletonForm
                    mode="inline"
                    source={forms[section.key] ?? sectionForm(section)}
                    record={section}
                    readOnly={readOnly}
                    successMessage={`${section.name} saved`}
                    onSave={(payload) => saveSection.mutateAsync({ sectionKey: section.key, payload })}
                  />
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </TabsContent>

        <TabsContent value="seo">
          <div className="rounded-[20px] border border-border bg-card p-5 sm:p-6">
            <SingletonForm
              mode="inline"
              source={SEO_FORM}
              record={page}
              readOnly={readOnly}
              successMessage="SEO settings saved"
              onSave={(payload) => saveSeo.mutateAsync(payload)}
              renderExtra={(values) => (
                <div className="mt-6">
                  <SearchPreview path={path} title={values.seoTitle as Localized} description={values.seoDescription as Localized} />
                </div>
              )}
            />
          </div>
        </TabsContent>
      </Tabs>
    </>
  )
}
