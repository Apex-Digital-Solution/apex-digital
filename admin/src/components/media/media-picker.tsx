import { Check, ImagePlus, Loader2, Upload, X } from "lucide-react"
import { useRef, useState } from "react"
import { Pagination } from "@/components/admin/pagination"
import { SearchInput } from "@/components/admin/search-input"
import { FormField } from "@/components/form/form-field"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import type { Media } from "@/lib/types"
import { cn } from "@/lib/utils"
import { ACCEPTED_IMAGES, MAX_UPLOAD_MB, useMediaList, useUploadMedia } from "./use-media"

/** Library grid + uploader in a dialog. Resolves with the chosen media item. */
export function MediaPickerDialog({
  open,
  onOpenChange,
  onSelect,
  selectedId,
}: {
  open: boolean
  onOpenChange(open: boolean): void
  onSelect(media: Media): void
  selectedId?: number | null
}) {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [picked, setPicked] = useState<Media | null>(null)
  const [dragging, setDragging] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const list = useMediaList({ page, pageSize: 18, search })
  const upload = useUploadMedia()

  const uploadFiles = async (files: FileList | File[]) => {
    for (const file of Array.from(files)) {
      try {
        const media = await upload.mutateAsync({ file })
        setPicked(media)
        setPage(1)
      } catch {
        /* toast already shown */
      }
    }
  }

  const choose = (media: Media) => {
    onSelect(media)
    onOpenChange(false)
    setPicked(null)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[92dvh] flex-col gap-0 p-0 sm:max-w-3xl">
        <DialogHeader className="border-b border-border px-5 py-4">
          <DialogTitle className="text-title-lg">Media library</DialogTitle>
          <DialogDescription>Choose an image or upload a new one (JPEG, PNG, WebP, AVIF, GIF, SVG · max {MAX_UPLOAD_MB} MB).</DialogDescription>
        </DialogHeader>

        <div
          className={cn("flex min-h-0 flex-1 flex-col", dragging && "bg-primary-container-pale/50")}
          onDragOver={(e) => {
            e.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDragging(false)
            if (e.dataTransfer.files.length) void uploadFiles(e.dataTransfer.files)
          }}
        >
          <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <SearchInput
              value={search}
              onChange={(v) => {
                setSearch(v)
                setPage(1)
              }}
              placeholder="Search by file name"
              shortcut={false}
            />
            <Button type="button" variant="outline" onClick={() => fileRef.current?.click()} disabled={upload.isPending}>
              {upload.isPending ? <Loader2 className="animate-spin" /> : <Upload />}
              Upload
            </Button>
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
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-4">
            {list.isLoading ? (
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
                {Array.from({ length: 12 }, (_, i) => (
                  <Skeleton key={i} className="aspect-square rounded-xl" />
                ))}
              </div>
            ) : list.data?.data.length ? (
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
                {list.data.data.map((m) => {
                  const active = (picked?.id ?? selectedId) === m.id
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPicked(m)}
                      onDoubleClick={() => choose(m)}
                      title={m.originalName}
                      className={cn(
                        "group relative aspect-square cursor-pointer overflow-hidden rounded-xl border bg-[repeating-conic-gradient(#f1f5f9_0_25%,#fff_0_50%)] bg-[length:16px_16px] transition",
                        active ? "border-primary ring-3 ring-primary-container" : "border-border hover:border-outline-variant",
                      )}
                    >
                      <img src={m.url} alt={m.alt?.en ?? ""} loading="lazy" className="size-full object-contain p-1.5" />
                      {active && (
                        <span className="absolute top-1.5 right-1.5 grid size-5 place-items-center rounded-full bg-primary text-white">
                          <Check className="size-3" />
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex w-full cursor-pointer flex-col items-center gap-3 rounded-2xl border border-dashed border-input px-6 py-14 text-center hover:border-primary"
              >
                <ImagePlus className="size-8 text-primary" />
                <span className="text-title-md">{search ? "No images match your search" : "No images yet"}</span>
                <span className="text-body-md text-on-surface-variant">Drop files here or click to upload.</span>
              </button>
            )}
          </div>
          {list.data && list.data.meta.totalPages > 1 && <Pagination meta={list.data.meta} shown={list.data.data.length} onPageChange={setPage} />}
        </div>

        <DialogFooter className="m-0 flex-row items-center justify-between rounded-b-lg border-t px-5 py-3 sm:justify-between">
          <p className="truncate text-body-sm text-on-surface-variant">{picked ? picked.originalName : "Select an image"}</p>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="button" disabled={!picked} onClick={() => picked && choose(picked)}>
              Use image
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** Form control showing the selected image with change / remove actions. */
export function MediaInput({
  label,
  value,
  onChange,
  hint,
  aspect = "video",
  className,
}: {
  label: string
  value: Media | null | undefined
  onChange(value: Media | null): void
  hint?: string
  aspect?: "video" | "square" | "wide" | "logo"
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const ratio = { video: "aspect-[16/10]", square: "aspect-square max-w-48", wide: "aspect-[1200/630]", logo: "aspect-[4/1]" }[aspect]

  return (
    <FormField label={label} hint={hint} className={className}>
      {value ? (
        <div className={cn("group relative overflow-hidden rounded-2xl border border-border bg-[repeating-conic-gradient(#f1f5f9_0_25%,#fff_0_50%)] bg-[length:16px_16px]", ratio)}>
          <img src={value.url} alt={value.alt?.en ?? ""} className="size-full object-contain p-2" />
          <div className="absolute inset-x-2 bottom-2 flex justify-end gap-1.5">
            <Button type="button" size="sm" variant="outline" className="shadow-sm" onClick={() => setOpen(true)}>
              Change
            </Button>
            <Button type="button" size="icon-sm" variant="outline" className="bg-card text-danger shadow-sm hover:text-danger" onClick={() => onChange(null)} aria-label={`Remove ${label}`}>
              <X />
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={cn(
            "flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-input bg-surface-dim/60 text-on-surface-variant transition-colors hover:border-primary hover:bg-primary-container-pale/40 hover:text-primary",
            ratio,
          )}
        >
          <ImagePlus className="size-6" />
          <span className="text-label-sm">Choose image</span>
        </button>
      )}
      <MediaPickerDialog open={open} onOpenChange={setOpen} onSelect={onChange} selectedId={value?.id} />
    </FormField>
  )
}
