import { zodResolver } from "@hookform/resolvers/zod"
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Loader2, LockOpen, MoreHorizontal, Pencil, Plus, ShieldCheck, Trash2, UserPlus } from "lucide-react"
import { useEffect, useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { useSearchParams } from "react-router"
import { toast } from "sonner"
import { z } from "zod"
import { useAuth } from "@/auth/auth-context"
import { useConfirm } from "@/components/admin/confirm-dialog"
import { DataTable, EmptyState, type Column } from "@/components/admin/data-table"
import { PageHeader } from "@/components/admin/page-header"
import { Pagination } from "@/components/admin/pagination"
import { SearchInput } from "@/components/admin/search-input"
import { StatusBadge } from "@/components/admin/status-badge"
import { FormField } from "@/components/form/form-field"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { ApiError, apiData, errorMessage, request } from "@/lib/api"
import { formatDateTime, initials, timeAgo } from "@/lib/format"
import type { Paginated } from "@/lib/types"

interface UserRow {
  id: number
  name: string
  email: string
  isActive: boolean
  lockedUntil: string | null
  lastLoginAt: string | null
  createdAt: string
  role: { id: number; name: string; isSystem: boolean }
}
interface RoleOption {
  id: number
  name: string
  isSystem: boolean
}

export const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{10,128}$/
export const PASSWORD_HINT = "At least 10 characters with upper-case, lower-case letters and a number."

const isLocked = (u: UserRow) => !!u.lockedUntil && new Date(u.lockedUntil) > new Date()

function UserDialog({ user, open, onOpenChange }: { user: UserRow | null; open: boolean; onOpenChange(o: boolean): void }) {
  const { user: me, can } = useAuth()
  const qc = useQueryClient()
  const isCreate = !user
  const isSelf = user?.id === me?.id
  const roles = useQuery({ queryKey: ["roles", "options"], queryFn: () => apiData<RoleOption[]>("/admin/roles/options"), enabled: open })

  const schema = z.object({
    name: z.string().trim().min(1, "Name is required").max(120),
    email: z.string().trim().pipe(z.email("Enter a valid e-mail")),
    roleId: z.string().min(1, "Choose a role"),
    password: isCreate
      ? z.string().regex(PASSWORD_RULE, PASSWORD_HINT)
      : z.string().refine((v) => !v || PASSWORD_RULE.test(v), PASSWORD_HINT),
    isActive: z.boolean(),
  })
  type Values = z.infer<typeof schema>
  const form = useForm<Values>({ resolver: zodResolver(schema) })
  useEffect(() => {
    if (open)
      form.reset({
        name: user?.name ?? "",
        email: user?.email ?? "",
        roleId: user ? String(user.role.id) : "",
        password: "",
        isActive: user?.isActive ?? true,
      })
  }, [open, user, form])

  const save = useMutation({
    mutationFn: (v: Values) => {
      const body = { name: v.name, email: v.email, roleId: Number(v.roleId), isActive: v.isActive, ...(v.password ? { password: v.password } : {}) }
      return isCreate ? apiData("/admin/users", { method: "POST", body }) : apiData(`/admin/users/${user!.id}`, { method: "PATCH", body })
    },
    onSuccess: () => {
      toast.success(isCreate ? "User created" : "User saved")
      void qc.invalidateQueries({ queryKey: ["users"] })
      onOpenChange(false)
    },
    onError: (err) => {
      if (err instanceof ApiError && err.status === 409) form.setError("email", { message: "This e-mail is already in use" })
      toast.error(errorMessage(err))
    },
  })

  const errors = form.formState.errors
  // Only a Super Admin may hand out the Super Admin role.
  const assignable = (roles.data ?? []).filter((r) => !r.isSystem || me?.isSuperAdmin)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-title-lg">{isCreate ? "Invite a user" : `Edit ${user!.name}`}</DialogTitle>
          <DialogDescription>{isCreate ? "They’ll sign in with this e-mail and password." : "Leave the password empty to keep the current one."}</DialogDescription>
        </DialogHeader>
        <form id="user-form" noValidate onSubmit={form.handleSubmit((v) => save.mutate(v))} className="flex flex-col gap-4">
          <FormField label="Full name" htmlFor="u-name" error={errors.name?.message} required>
            <Input id="u-name" autoComplete="off" {...form.register("name")} aria-invalid={!!errors.name} />
          </FormField>
          <FormField label="E-mail" htmlFor="u-email" error={errors.email?.message} required>
            <Input id="u-email" type="email" autoComplete="off" {...form.register("email")} aria-invalid={!!errors.email} />
          </FormField>
          <FormField label="Role" error={errors.roleId?.message} required hint={isSelf ? "You can’t change your own role." : undefined}>
            <Controller
              control={form.control}
              name="roleId"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange} disabled={isSelf || (user?.role.isSystem && !me?.isSuperAdmin)}>
                  <SelectTrigger className="w-full" aria-label="Role">
                    <SelectValue placeholder="Choose a role" />
                  </SelectTrigger>
                  <SelectContent>
                    {assignable.map((r) => (
                      <SelectItem key={r.id} value={String(r.id)}>
                        {r.name}
                      </SelectItem>
                    ))}
                    {user && !assignable.some((r) => r.id === user.role.id) && <SelectItem value={String(user.role.id)}>{user.role.name}</SelectItem>}
                  </SelectContent>
                </Select>
              )}
            />
          </FormField>
          <FormField
            label={isCreate ? "Password" : "Reset password"}
            htmlFor="u-password"
            error={errors.password?.message}
            required={isCreate}
            hint={isCreate ? PASSWORD_HINT : "Optional. Setting a new password signs the user out everywhere."}
          >
            <Input id="u-password" type="password" autoComplete="new-password" {...form.register("password")} aria-invalid={!!errors.password} />
          </FormField>
          <Controller
            control={form.control}
            name="isActive"
            render={({ field }) => (
              <label className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-surface-dim/50 px-4 py-3">
                <span>
                  <span className="block text-label-md">Active</span>
                  <span className="block text-body-sm text-on-surface-variant">Inactive users can’t sign in.</span>
                </span>
                <Switch checked={field.value} onCheckedChange={field.onChange} disabled={isSelf} aria-label="Active" />
              </label>
            )}
          />
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form="user-form" disabled={save.isPending || !can("users", isCreate ? "create" : "update")}>
            {save.isPending && <Loader2 className="animate-spin" />}
            {isCreate ? "Create user" : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function UsersPage() {
  const { user: me, can } = useAuth()
  const confirm = useConfirm()
  const qc = useQueryClient()
  const [params, setParams] = useSearchParams()
  const [dialog, setDialog] = useState<{ open: boolean; user: UserRow | null }>({ open: false, user: null })
  const page = Number(params.get("page") ?? 1) || 1
  const search = params.get("search") ?? ""

  const list = useQuery({
    queryKey: ["users", { page, search }],
    queryFn: () => request<Paginated<UserRow>>("/admin/users", { query: { page, pageSize: 10, search: search || undefined } }),
    placeholderData: keepPreviousData,
  })
  const act = useMutation({
    mutationFn: ({ id, action }: { id: number; action: "unlock" | "delete" }) =>
      action === "unlock" ? apiData(`/admin/users/${id}/unlock`, { method: "POST" }) : apiData(`/admin/users/${id}`, { method: "DELETE" }),
    onSuccess: (_d, v) => {
      toast.success(v.action === "unlock" ? "Account unlocked" : "User deleted")
      void qc.invalidateQueries({ queryKey: ["users"] })
    },
    onError: (e) => toast.error(errorMessage(e)),
  })

  const canEdit = (u: UserRow) => can("users", "update") && (!u.role.isSystem || !!me?.isSuperAdmin)

  const columns: Column<UserRow>[] = [
    {
      key: "user",
      header: "User",
      mobile: "primary",
      cell: (u) => (
        <div className="flex min-w-0 items-center gap-3">
          <Avatar className="size-9">
            <AvatarFallback className="bg-primary-container-pale text-[12px] font-bold text-on-primary-container">{initials(u.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-label-md">
              {u.name} {u.id === me?.id && <span className="text-on-surface-muted">(you)</span>}
            </p>
            <p className="truncate text-body-sm text-on-surface-muted">{u.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: "role",
      header: "Role",
      mobile: "meta",
      className: "w-48",
      cell: (u) =>
        u.role.isSystem ? (
          <StatusBadge tone="primary" dot={false}>
            <ShieldCheck className="size-3.5" /> {u.role.name}
          </StatusBadge>
        ) : (
          <StatusBadge dot={false}>{u.role.name}</StatusBadge>
        ),
    },
    {
      key: "status",
      header: "Status",
      mobile: "meta",
      className: "w-32",
      cell: (u) =>
        !u.isActive ? <StatusBadge>Inactive</StatusBadge> : isLocked(u) ? <StatusBadge tone="danger">Locked</StatusBadge> : <StatusBadge tone="success">Active</StatusBadge>,
    },
    { key: "login", header: "Last sign-in", mobile: "hidden", className: "w-40 whitespace-nowrap", cell: (u) => <span title={formatDateTime(u.lastLoginAt)}>{u.lastLoginAt ? timeAgo(u.lastLoginAt) : "Never"}</span> },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      mobile: "trailing",
      className: "w-14 text-right",
      cell: (u) =>
        canEdit(u) || can("users", "delete") ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" onClick={(e) => e.stopPropagation()} aria-label={`Actions for ${u.name}`}>
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
              {canEdit(u) && (
                <DropdownMenuItem onSelect={() => setDialog({ open: true, user: u })}>
                  <Pencil /> Edit
                </DropdownMenuItem>
              )}
              {canEdit(u) && isLocked(u) && (
                <DropdownMenuItem onSelect={() => act.mutate({ id: u.id, action: "unlock" })}>
                  <LockOpen /> Unlock account
                </DropdownMenuItem>
              )}
              {can("users", "delete") && u.id !== me?.id && (!u.role.isSystem || me?.isSuperAdmin) && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    onSelect={async () => {
                      if (await confirm({ title: `Delete ${u.name}?`, description: "They will lose access immediately. This can’t be undone." }))
                        act.mutate({ id: u.id, action: "delete" })
                    }}
                  >
                    <Trash2 /> Delete
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null,
    },
  ]

  return (
    <>
      <PageHeader
        title="Users"
        description="People who can sign in to this admin panel. What they can do is set by their role."
        actions={
          can("users", "create") && (
            <Button onClick={() => setDialog({ open: true, user: null })}>
              <Plus /> New user
            </Button>
          )
        }
      />
      <div className="overflow-hidden rounded-[20px] border border-border bg-card">
        <div className="border-b border-border px-4 py-4 sm:px-5">
          <SearchInput
            value={search}
            onChange={(v) =>
              setParams((p) => {
                const n = new URLSearchParams(p)
                if (v) n.set("search", v)
                else n.delete("search")
                n.delete("page")
                return n
              })
            }
            placeholder="Search name or e-mail"
          />
        </div>
        <DataTable
          columns={columns}
          rows={list.data?.data}
          loading={list.isLoading}
          error={list.error ? errorMessage(list.error) : null}
          onRetry={() => void list.refetch()}
          onRowClick={(u) => canEdit(u) && setDialog({ open: true, user: u })}
          empty={<EmptyState icon={<UserPlus className="size-6" />} title="No users found" />}
        />
        {list.data && list.data.meta.total > 0 && (
          <Pagination
            meta={list.data.meta}
            shown={list.data.data.length}
            onPageChange={(p) =>
              setParams((prev) => {
                const n = new URLSearchParams(prev)
                n.set("page", String(p))
                return n
              })
            }
          />
        )}
      </div>
      <UserDialog user={dialog.user} open={dialog.open} onOpenChange={(open) => setDialog((d) => ({ ...d, open }))} />
    </>
  )
}
