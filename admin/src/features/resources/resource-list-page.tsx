import { lowerNoun } from "@/lib/format"
import { ArrowUpDown, ExternalLink, MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react"
import { useCallback, useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router"
import { useAuth } from "@/auth/auth-context"
import { useConfirm } from "@/components/admin/confirm-dialog"
import { DataTable, EmptyState, type Column } from "@/components/admin/data-table"
import { PageHeader } from "@/components/admin/page-header"
import { Pagination } from "@/components/admin/pagination"
import { SearchInput } from "@/components/admin/search-input"
import { PublishedBadge } from "@/components/admin/status-badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { errorMessage, WEBSITE_URL } from "@/lib/api"
import type { EntityRecord } from "@/lib/types"
import { ReorderSheet } from "./reorder-sheet"
import { useResourceList, useResourceMutations } from "./resource-hooks"
import type { ResourceConfig } from "./types"

const ALL = "__all__"

/** `AdminListPage` for any content collection: search, filters, table, pagination, actions. */
export function ResourceListPage({ config }: { config: ResourceConfig }) {
  const { can } = useAuth()
  const navigate = useNavigate()
  const confirm = useConfirm()
  const [params, setParams] = useSearchParams()
  const [reorderOpen, setReorderOpen] = useState(false)
  const { patch, remove } = useResourceMutations(config)

  const page = Number(params.get("page") ?? 1) || 1
  const search = params.get("search") ?? ""
  const query: Record<string, string | number | undefined> = { page, pageSize: 10, search: search || undefined }
  if (config.publishable && params.get("published")) query.published = params.get("published")!
  config.filters?.forEach((f) => {
    const v = params.get(f.param)
    if (v) query[f.param] = v
  })
  const list = useResourceList(config, query)

  const setParam = useCallback(
    (key: string, value: string | null) =>
      setParams(
        (p) => {
          const next = new URLSearchParams(p)
          if (value) next.set(key, value)
          else next.delete(key)
          if (key !== "page") next.delete("page")
          return next
        },
        { replace: true },
      ),
    [setParams],
  )

  const canCreate = can(config.module, "create")
  const canUpdate = can(config.module, "update")
  const canDelete = can(config.module, "delete")

  const onDelete = async (row: EntityRecord) => {
    const ok = await confirm({
      title: `Delete “${config.titleOf(row)}”?`,
      description: "This permanently removes it from the website. This can’t be undone.",
    })
    if (ok) remove.mutate(row.id)
  }

  const columns: Column<EntityRecord>[] = [
    ...config.columns,
    ...(config.publishable
      ? [
          {
            key: "published",
            header: "Visible",
            mobile: "meta" as const,
            className: "w-28",
            cell: (row: EntityRecord) =>
              canUpdate ? (
                <span onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()} className="inline-flex items-center gap-2">
                  <Switch
                    checked={!!row.isPublished}
                    onCheckedChange={(checked) => patch.mutate({ id: row.id, payload: { isPublished: checked } })}
                    aria-label={`${row.isPublished ? "Hide" : "Publish"} ${config.titleOf(row)}`}
                  />
                  <span className="hidden text-body-sm text-on-surface-variant lg:inline">{row.isPublished ? "Live" : "Hidden"}</span>
                </span>
              ) : (
                <PublishedBadge published={row.isPublished} />
              ),
          },
        ]
      : []),
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      className: "w-14 text-right",
      mobile: "trailing",
      cell: (row) => {
        const path = config.websitePath?.(row)
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" onClick={(e) => e.stopPropagation()} aria-label={`Actions for ${config.titleOf(row)}`}>
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
              <DropdownMenuItem onSelect={() => void navigate(`/content/${config.key}/${row.id}`)}>
                <Pencil /> {canUpdate ? "Edit" : "View"}
              </DropdownMenuItem>
              {path && row.isPublished !== false && (
                <DropdownMenuItem asChild>
                  <a href={`${WEBSITE_URL}/en${path}`} target="_blank" rel="noopener noreferrer">
                    <ExternalLink /> View on website
                  </a>
                </DropdownMenuItem>
              )}
              {canDelete && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive" onSelect={() => void onDelete(row)}>
                    <Trash2 /> Delete
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]

  const filtersActive = !!search || !!params.get("published") || !!config.filters?.some((f) => params.get(f.param))

  return (
    <>
      <PageHeader
        title={config.title}
        description={config.description}
        actions={
          <>
            {config.orderable && canUpdate && (
              <Button variant="outline" onClick={() => setReorderOpen(true)}>
                <ArrowUpDown /> Reorder
              </Button>
            )}
            {canCreate && (
              <Button asChild>
                <Link to={`/content/${config.key}/new`}>
                  <Plus /> New {lowerNoun(config.singular)}
                </Link>
              </Button>
            )}
          </>
        }
      />

      <div className="overflow-hidden rounded-[20px] border border-border bg-card">
        <div className="flex flex-col gap-3 border-b border-border px-4 py-4 sm:flex-row sm:flex-wrap sm:items-center sm:px-5">
          <SearchInput value={search} onChange={(v) => setParam("search", v || null)} placeholder={config.searchPlaceholder} />
          {config.publishable && (
            <Select value={params.get("published") ?? ALL} onValueChange={(v) => setParam("published", v === ALL ? null : v)}>
              <SelectTrigger className="h-[38px] w-full sm:w-40" aria-label="Visibility filter">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All items</SelectItem>
                <SelectItem value="true">Published</SelectItem>
                <SelectItem value="false">Hidden</SelectItem>
              </SelectContent>
            </Select>
          )}
          {config.filters?.map((f) => (
            <Select key={f.param} value={params.get(f.param) ?? ALL} onValueChange={(v) => setParam(f.param, v === ALL ? null : v)}>
              <SelectTrigger className="h-[38px] w-full sm:w-44" aria-label={f.label}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>{f.label}: all</SelectItem>
                {f.options.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ))}
        </div>

        <DataTable
          columns={columns}
          rows={list.data?.data}
          loading={list.isLoading}
          error={list.error ? errorMessage(list.error) : null}
          onRetry={() => void list.refetch()}
          onRowClick={(row) => void navigate(`/content/${config.key}/${row.id}`)}
          empty={
            <EmptyState
              icon={<config.icon className="size-6" />}
              title={filtersActive ? "No matches" : `No ${config.title.toLowerCase()} yet`}
              description={filtersActive ? "Try a different search or filter." : `Create your first ${lowerNoun(config.singular)} to show it on the website.`}
              action={
                !filtersActive &&
                canCreate && (
                  <Button asChild size="sm">
                    <Link to={`/content/${config.key}/new`}>
                      <Plus /> New {lowerNoun(config.singular)}
                    </Link>
                  </Button>
                )
              }
            />
          }
        />
        {list.data && list.data.meta.total > 0 && (
          <Pagination meta={list.data.meta} shown={list.data.data.length} onPageChange={(p) => setParam("page", String(p))} />
        )}
      </div>

      {config.orderable && <ReorderSheet config={config} open={reorderOpen} onOpenChange={setReorderOpen} />}
    </>
  )
}
