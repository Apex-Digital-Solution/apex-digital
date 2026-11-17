import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Copy, ImagePlus, Loader2, Save, Trash2, Upload } from "lucide-react"
import { useRef, useState } from "react"
import { useSearchParams } from "react-router"
import { toast } from "sonner"
import { useAuth } from "@/auth/auth-context"
import { useConfirm } from "@/components/admin/confirm-dialog"
import { EmptyState, ErrorState } from "@/components/admin/data-table"
import { PageHeader } from "@/components/admin/page-header"
import { Pagination } from "@/components/admin/pagination"
import { SearchInput } from "@/components/admin/search-input"
import { LocalizedInput } from "@/components/form/localized-input"
import { ACCEPTED_IMAGES, MAX_UPLOAD_MB, useMediaList, useUploadMedia } from "@/components/media/use-media"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { apiData, errorMessage } from "@/lib/api"
import { formatBytes, formatDateTime } from "@/lib/format"
import type { Localized, Media } from "@/lib/types"
import { cn } from "@/lib/utils"

const ALL = "__all__"

function MediaDetails({ media, onClose }: { media: Media | null; onClose(): void }) {
  const { can } = useAuth()
  const confirm = useConfirm()
  const qc = useQueryClient()
  const [alt, setAlt] = useState<Localized>({ en: "", my: "" })
  const [forId, setForId] = useState<number | null>(null)
  if ((media?.id ?? null) !== forId) {
    setForId(media?.id ?? null)
    setAlt(media?.alt ?? { en: "", my: "" })
  }

  const save = useMutation({
    mutationFn: () => apiData<Media>(`/admin/media/${media!.id}`, { method: "PATCH", body: { alt } }),
    onSuccess: () => {
      toast.success("Alt text saved")
      void qc.invalidateQueries({ queryKey: ["media"] })
    },
    onError: (err) => toast.error(errorMessage(err)),
  })
  const remove = useMutation({
    mutationFn: () => apiData(`/admin/media/${media!.id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Image deleted")
      void qc.invalidateQueries({ queryKey: ["media"] })
      onClose()
    },
    onError: (err) => toast.error(errorMessage(err)),
  })

  return (
    <Sheet open={!!media} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="flex w-full flex-col gap-0 sm:max-w-md">
        {media && (
          <>
            <SheetHeader className="border-b border-border">
              <SheetTitle className="truncate pr-6 text-title-lg">{media.originalName}</SheetTitle>
              <SheetDescription>
                {media.mimeType} · {formatBytes(media.size)}
                {media.width ? ` · ${media.width}×${media.height}px` : ""}
              </SheetDescription>
            </SheetHeader>
            <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-5">
              <div className="grid aspect-[4/3] place-items-center overflow-hidden rounded-2xl border border-border bg-[repeating-conic-gradient(#f1f5f9_0_25%,#fff_0_50%)] bg-[length:16px_16px]">
                <img src={media.url} alt={media.alt?.en ?? ""} className="max-h-full max-w-full object-contain p-3" />
              </div>
              <div className="flex gap-2">
                <input readOnly value={media.url} aria-label="File URL" className="h-9 min-w-0 flex-1 rounded-full border border-input bg-surface-dim px-3 text-body-sm text-on-surface-variant" />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void navigator.clipboard.writeText(media.url).then(() => toast.success("URL copied"))}
                >
                  <Copy /> Copy
                </Button>
              </div>
              <LocalizedInput label="Alt text" value={alt} onChange={setAlt} hint="Describes the image for screen readers and Google Images." />
              <p className="text-body-sm text-on-surface-muted">Uploaded {formatDateTime(media.createdAt)}</p>
            </div>
            <SheetFooter className="flex-row justify-between border-t border-border">
              {can("media", "delete") ? (
                <Button
                  variant="destructive"
                  onClick={async () => {
                    const ok = await confirm({
                      title: "Delete this image?",
                      description: "Any logo, cover or photo using it will be left empty on the website. This can’t be undone.",
                    })
                    if (ok) remove.mutate()
                  }}
                >
                  <Trash2 /> Delete
                </Button>
              ) : (
                <span />
              )}
              {can("media", "update") && (
                <Button onClick={() => save.mutate()} disabled={save.isPending}>
                  {save.isPending ? <Loader2 className="animate-spin" /> : <Save />} Save
                </Button>
              )}
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

export function MediaLibraryPage() {
  const { can } = useAuth()
  const [params, setParams] = useSearchParams()
  const [selected, setSelected] = useState<Media | null>(null)
  const [dragging, setDragging] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const upload = useUploadMedia()

  const page = Number(params.get("page") ?? 1) || 1
  const search = params.get("search") ?? ""
  const kind = params.get("kind") ?? ""
  const list = useMediaList({ page, pageSize: 24, search: search || undefined, kind: kind || undefined })
  const set = (key: string, value: string | null) =>
    setParams((p) => {
      const n = new URLSearchParams(p)
      if (value) n.set(key, value)
      else n.delete(key)
      if (key !== "page") n.delete("page")
      return n
    })

  const uploadFiles = async (files: FileList | File[]) => {
    let count = 0
    for (const file of Array.from(files)) {
      try {
        await upload.mutateAsync({ file })
        count++
      } catch {
        /* toast shown */
      }
    }
    if (count) toast.success(`${count} image${count > 1 ? "s" : ""} uploaded`)
  }
  const canUpload = can("media", "create")

  return (
    <div
      onDragOver={(e) => {
        if (!canUpload) return
        e.preventDefault()
        setDragging(true)
      }}
      onDragLeave={(e) => e.currentTarget === e.target && setDragging(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragging(false)
        if (canUpload && e.dataTransfer.files.length) void uploadFiles(e.dataTransfer.files)
      }}
    >
      <PageHeader
        title="Media library"
        description={`Images used across the website. Uploads are optimised automatically (max ${MAX_UPLOAD_MB} MB).`}
        actions={
          canUpload && (
            <Button onClick={() => fileRef.current?.click()} disabled={upload.isPending}>
              {upload.isPending ? <Loader2 className="animate-spin" /> : <Upload />} Upload images
            </Button>
          )
        }
      />
      <input
        ref={fileRef}
        type="file"
        accept={ACCEPTED_IMAGES}
        multiple
        hidden
        onChange={(e) => {
          if (e.target.files) void uploadFiles(e.target.files)
          e.target.value = ""
        }}
      />

      <div className={cn("overflow-hidden rounded-[20px] border border-border bg-card transition", dragging && "border-primary ring-3 ring-primary-container-pale")}>
        <div className="flex flex-col gap-3 border-b border-border px-4 py-4 sm:flex-row sm:items-center sm:px-5">
          <SearchInput value={search} onChange={(v) => set("search", v || null)} placeholder="Search by file name" />
          <Select value={kind || ALL} onValueChange={(v) => set("kind", v === ALL ? null : v)}>
            <SelectTrigger className="h-[38px] w-full sm:w-40" aria-label="File type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All files</SelectItem>
              <SelectItem value="image">Photos</SelectItem>
              <SelectItem value="svg">SVG / logos</SelectItem>
            </SelectContent>
          </Select>
          {dragging && <p className="text-label-sm text-primary sm:ml-auto">Drop to upload</p>}
        </div>

        <div className="p-4 sm:p-5">
          {list.error ? (
            <ErrorState message={errorMessage(list.error)} onRetry={() => void list.refetch()} />
          ) : list.isLoading ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
              {Array.from({ length: 12 }, (_, i) => (
                <Skeleton key={i} className="aspect-square rounded-2xl" />
              ))}
            </div>
          ) : list.data?.data.length ? (
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
              {list.data.data.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => setSelected(m)}
                    className="group w-full cursor-pointer text-left focus-visible:outline-none"
                  >
                    <span className="block aspect-square overflow-hidden rounded-2xl border border-border bg-[repeating-conic-gradient(#f1f5f9_0_25%,#fff_0_50%)] bg-[length:16px_16px] transition group-hover:border-primary-container-strong group-focus-visible:ring-3 group-focus-visible:ring-primary-container">
                      <img src={m.url} alt={m.alt?.en ?? ""} loading="lazy" className="size-full object-contain p-2 transition duration-300 group-hover:scale-[1.03]" />
                    </span>
                    <span className="mt-2 block truncate text-label-sm text-on-surface">{m.originalName}</span>
                    <span className="block text-caption text-on-surface-muted">
                      {m.width ? `${m.width}×${m.height}` : m.mimeType.replace("image/", "").toUpperCase()} · {formatBytes(m.size)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={<ImagePlus className="size-6" />}
              title={search || kind ? "No images match" : "No images yet"}
              description={canUpload ? "Upload logos, photos and covers, or drag files onto this page." : undefined}
              action={
                canUpload && (
                  <Button size="sm" onClick={() => fileRef.current?.click()}>
                    <Upload /> Upload images
                  </Button>
                )
              }
            />
          )}
        </div>
        {list.data && list.data.meta.total > 0 && <Pagination meta={list.data.meta} shown={list.data.data.length} onPageChange={(p) => set("page", String(p))} />}
      </div>
      <MediaDetails media={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
