import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Archive, ArchiveRestore, Inbox, Mail, MailOpen, Phone, Reply, Trash2 } from "lucide-react"
import { useState } from "react"
import { useSearchParams } from "react-router"
import { toast } from "sonner"
import { useAuth } from "@/auth/auth-context"
import { useConfirm } from "@/components/admin/confirm-dialog"
import { DataTable, EmptyState, type Column } from "@/components/admin/data-table"
import { PageHeader } from "@/components/admin/page-header"
import { Pagination } from "@/components/admin/pagination"
import { SearchInput } from "@/components/admin/search-input"
import { StatusBadge } from "@/components/admin/status-badge"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { apiData, errorMessage, request } from "@/lib/api"
import { formatDateTime, timeAgo } from "@/lib/format"
import type { Paginated } from "@/lib/types"
import { cn } from "@/lib/utils"

type Status = "NEW" | "READ" | "ARCHIVED"
interface Message {
  id: number
  name: string
  email: string
  phone: string | null
  company: string | null
  service: string | null
  budget: string | null
  message: string
  locale: string
  status: Status
  createdAt: string
  readAt: string | null
}

const TABS: { value: Status | ""; label: string }[] = [
  { value: "NEW", label: "New" },
  { value: "READ", label: "Read" },
  { value: "ARCHIVED", label: "Archived" },
  { value: "", label: "All" },
]

const statusBadge = (s: Status) =>
  s === "NEW" ? <StatusBadge tone="primary">New</StatusBadge> : s === "READ" ? <StatusBadge>Read</StatusBadge> : <StatusBadge tone="neutral">Archived</StatusBadge>

function MessageSheet({ id, onClose }: { id: number | null; onClose(): void }) {
  const { can } = useAuth()
  const confirm = useConfirm()
  const qc = useQueryClient()
  const { data: msg, isLoading } = useQuery({
    queryKey: ["messages", "detail", id],
    queryFn: async () => {
      const m = await apiData<Message>(`/admin/messages/${id}`)
      void qc.invalidateQueries({ queryKey: ["messages", "counts"] })
      void qc.invalidateQueries({ queryKey: ["messages", "list"] })
      return m
    },
    enabled: id !== null,
  })
  const setStatus = useMutation({
    mutationFn: (status: Status) => apiData<Message>(`/admin/messages/${id}`, { method: "PATCH", body: { status } }),
    onSuccess: (m) => {
      qc.setQueryData(["messages", "detail", id], m)
      // not the detail query: re-fetching it would mark the message read again
      void qc.invalidateQueries({ queryKey: ["messages", "list"] })
      void qc.invalidateQueries({ queryKey: ["messages", "counts"] })
      toast.success(m.status === "ARCHIVED" ? "Archived" : m.status === "NEW" ? "Marked as unread" : "Moved to inbox")
      if (m.status !== "READ") onClose()
    },
    onError: (e) => toast.error(errorMessage(e)),
  })
  const remove = useMutation({
    mutationFn: () => apiData(`/admin/messages/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      qc.removeQueries({ queryKey: ["messages", "detail", id] })
      void qc.invalidateQueries({ queryKey: ["messages", "list"] })
      void qc.invalidateQueries({ queryKey: ["messages", "counts"] })
      toast.success("Message deleted")
      onClose()
    },
    onError: (e) => toast.error(errorMessage(e)),
  })

  const subject = encodeURIComponent(`Re: your project inquiry${msg?.service ? ` (${msg.service})` : ""}`)

  return (
    <Sheet open={id !== null} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="flex w-full flex-col gap-0 sm:max-w-lg">
        <SheetHeader className="border-b border-border">
          <SheetTitle className="text-title-lg">{msg?.name ?? "Message"}</SheetTitle>
          <SheetDescription>{msg ? `Received ${formatDateTime(msg.createdAt)}` : "Loading…"}</SheetDescription>
        </SheetHeader>
        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          {isLoading || !msg ? (
            <div className="flex flex-col gap-3">
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-32" />
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              <dl className="grid grid-cols-[110px_1fr] gap-x-4 gap-y-2.5 rounded-2xl bg-surface-dim p-4 text-body-md">
                <dt className="text-on-surface-muted">E-mail</dt>
                <dd className="min-w-0 truncate">
                  <a href={`mailto:${msg.email}`} className="text-primary hover:underline">
                    {msg.email}
                  </a>
                </dd>
                {msg.phone && (
                  <>
                    <dt className="text-on-surface-muted">Phone</dt>
                    <dd>
                      <a href={`tel:${msg.phone.replace(/\s/g, "")}`} className="text-primary hover:underline">
                        {msg.phone}
                      </a>
                    </dd>
                  </>
                )}
                {msg.company && (
                  <>
                    <dt className="text-on-surface-muted">Company</dt>
                    <dd>{msg.company}</dd>
                  </>
                )}
                {msg.service && (
                  <>
                    <dt className="text-on-surface-muted">Service</dt>
                    <dd>{msg.service}</dd>
                  </>
                )}
                {msg.budget && (
                  <>
                    <dt className="text-on-surface-muted">Budget</dt>
                    <dd>{msg.budget}</dd>
                  </>
                )}
                <dt className="text-on-surface-muted">Language</dt>
                <dd>{msg.locale === "my" ? "Myanmar" : "English"}</dd>
                <dt className="text-on-surface-muted">Status</dt>
                <dd>{statusBadge(msg.status)}</dd>
              </dl>
              <div>
                <p className="mb-2 text-label-md">Message</p>
                <p lang={msg.locale} className="rounded-2xl border border-border p-4 text-body-lg whitespace-pre-wrap">
                  {msg.message}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button asChild>
                  <a href={`mailto:${msg.email}?subject=${subject}`}>
                    <Reply /> Reply by e-mail
                  </a>
                </Button>
                {msg.phone && (
                  <Button asChild variant="outline">
                    <a href={`tel:${msg.phone.replace(/\s/g, "")}`}>
                      <Phone /> Call
                    </a>
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
        {msg && (
          <SheetFooter className="flex-row flex-wrap justify-between gap-2 border-t border-border">
            {can("messages", "delete") ? (
              <Button
                variant="destructive"
                onClick={async () => {
                  if (await confirm({ title: "Delete this message?", description: "It will be permanently removed from the inbox." })) remove.mutate()
                }}
              >
                <Trash2 /> Delete
              </Button>
            ) : (
              <span />
            )}
            {can("messages", "update") && (
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setStatus.mutate("NEW")} disabled={setStatus.isPending}>
                  <Mail /> Mark unread
                </Button>
                {msg.status === "ARCHIVED" ? (
                  <Button variant="outline" onClick={() => setStatus.mutate("READ")} disabled={setStatus.isPending}>
                    <ArchiveRestore /> Restore
                  </Button>
                ) : (
                  <Button onClick={() => setStatus.mutate("ARCHIVED")} disabled={setStatus.isPending}>
                    <Archive /> Archive
                  </Button>
                )}
              </div>
            )}
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  )
}

export function MessagesPage() {
  const [params, setParams] = useSearchParams()
  const [openId, setOpenId] = useState<number | null>(null)
  const status = (params.has("status") ? params.get("status") : "NEW") as Status | ""
  const page = Number(params.get("page") ?? 1) || 1
  const search = params.get("search") ?? ""
  const set = (key: string, value: string | null) =>
    setParams((p) => {
      const n = new URLSearchParams(p)
      if (value === null) n.delete(key)
      else n.set(key, value)
      if (key !== "page") n.delete("page")
      return n
    })

  const list = useQuery({
    queryKey: ["messages", "list", { status, page, search }],
    queryFn: () => request<Paginated<Message>>("/admin/messages", { query: { status: status || undefined, page, pageSize: 10, search: search || undefined } }),
    placeholderData: keepPreviousData,
  })
  const counts = useQuery({ queryKey: ["messages", "counts"], queryFn: () => apiData<{ new: number; read: number; archived: number }>("/admin/messages/counts") })

  const columns: Column<Message>[] = [
    {
      key: "from",
      header: "From",
      mobile: "primary",
      cell: (m) => (
        <div className="flex min-w-0 items-center gap-3">
          <span className={cn("grid size-9 shrink-0 place-items-center rounded-full", m.status === "NEW" ? "bg-primary text-white" : "bg-surface-container text-on-surface-variant")}>
            {m.status === "NEW" ? <Mail className="size-4" /> : <MailOpen className="size-4" />}
          </span>
          <div className="min-w-0">
            <p className={cn("truncate text-label-md", m.status === "NEW" ? "font-bold text-on-surface" : "text-on-surface-variant")}>{m.name}</p>
            <p className="truncate text-body-sm text-on-surface-muted">{m.email}</p>
          </div>
        </div>
      ),
    },
    { key: "message", header: "Message", mobile: "hidden", className: "max-w-md", cell: (m) => <p className="line-clamp-1 text-on-surface-variant">{m.message}</p> },
    { key: "service", header: "Service", mobile: "hidden", className: "w-44", cell: (m) => <span className="line-clamp-1">{m.service ?? "—"}</span> },
    { key: "date", header: "Received", mobile: "meta", className: "w-32 whitespace-nowrap", cell: (m) => timeAgo(m.createdAt) },
    { key: "status", header: "Status", mobile: "hidden", className: "w-28", cell: (m) => statusBadge(m.status) },
  ]

  const countFor = (v: Status | "") =>
    v === "NEW" ? counts.data?.new : v === "READ" ? counts.data?.read : v === "ARCHIVED" ? counts.data?.archived : undefined

  return (
    <>
      <PageHeader title="Messages" description="Inquiries sent through the website contact form." />
      <div className="overflow-hidden rounded-[20px] border border-border bg-card">
        <div className="flex flex-col gap-3 border-b border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex gap-1 overflow-x-auto rounded-full bg-surface-container p-1" role="tablist" aria-label="Message status">
            {TABS.map((t) => (
              <button
                key={t.label}
                type="button"
                role="tab"
                aria-selected={status === t.value}
                onClick={() => set("status", t.value)}
                className={cn(
                  "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-label-sm transition-colors",
                  status === t.value ? "bg-surface text-on-surface shadow-sm" : "text-on-surface-variant hover:text-on-surface",
                )}
              >
                {t.label}
                {countFor(t.value) !== undefined && <span className="text-on-surface-muted tabular-nums">{countFor(t.value)}</span>}
              </button>
            ))}
          </div>
          <SearchInput value={search} onChange={(v) => set("search", v || null)} placeholder="Search name, e-mail, text" />
        </div>
        <DataTable
          columns={columns}
          rows={list.data?.data}
          loading={list.isLoading}
          error={list.error ? errorMessage(list.error) : null}
          onRetry={() => void list.refetch()}
          onRowClick={(m) => setOpenId(m.id)}
          empty={
            <EmptyState
              icon={<Inbox className="size-6" />}
              title={status === "NEW" ? "Inbox zero" : "No messages"}
              description={status === "NEW" ? "New inquiries from the website will appear here." : undefined}
            />
          }
        />
        {list.data && list.data.meta.total > 0 && <Pagination meta={list.data.meta} shown={list.data.data.length} onPageChange={(p) => set("page", String(p))} />}
      </div>
      <MessageSheet id={openId} onClose={() => setOpenId(null)} />
    </>
  )
}
