import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Loader2, Lock, Plus, Save, ShieldCheck, Trash2, Users } from "lucide-react"
import { useMemo, useState } from "react"
import { Link, useNavigate, useParams } from "react-router"
import { toast } from "sonner"
import { useAuth } from "@/auth/auth-context"
import { useConfirm } from "@/components/admin/confirm-dialog"
import { ErrorState } from "@/components/admin/data-table"
import { PageHeader } from "@/components/admin/page-header"
import { StatusBadge } from "@/components/admin/status-badge"
import { NavigationGuard } from "@/components/admin/use-unsaved-guard"
import { FormField, FormSection } from "@/components/form/form-field"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { apiData, errorMessage, request } from "@/lib/api"
import type { Paginated, PermissionAction } from "@/lib/types"
import { cn } from "@/lib/utils"

interface ModuleDef {
  key: string
  label: string
  group: "content" | "inbox" | "administration"
  actions: PermissionAction[]
}
interface RoleRow {
  id: number
  name: string
  description: string | null
  isSystem: boolean
  updatedAt: string
  permissions: { module: string; action: string }[]
  _count: { users: number }
}

const ACTIONS: PermissionAction[] = ["view", "create", "update", "delete"]
const GROUP_LABEL = { content: "Website content", inbox: "Inbox", administration: "Administration" }
const key = (m: string, a: string) => `${m}:${a}`

export function RolesListPage() {
  const { can } = useAuth()
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["roles", "list"],
    queryFn: () => request<Paginated<RoleRow>>("/admin/roles", { query: { pageSize: 100 } }),
  })
  return (
    <>
      <PageHeader
        title="Roles & permissions"
        description="A role is a set of permissions per module. Every user has exactly one role."
        actions={
          can("roles", "create") && (
            <Button asChild>
              <Link to="/roles/new">
                <Plus /> New role
              </Link>
            </Button>
          )
        }
      />
      {error ? (
        <ErrorState message={errorMessage(error)} onRetry={() => void refetch()} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {isLoading
            ? Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-44 rounded-[20px]" />)
            : data?.data.map((r) => (
                <Link
                  key={r.id}
                  to={`/roles/${r.id}`}
                  className="flex flex-col gap-4 rounded-[20px] border border-border bg-card p-5 transition hover:-translate-y-0.5 hover:border-primary-container-strong hover:shadow-[0_12px_30px_-18px_rgba(0,102,204,0.45)] focus-visible:ring-3 focus-visible:ring-primary-container-pale focus-visible:outline-none"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="grid size-10 place-items-center rounded-xl bg-primary-container-pale text-primary">
                      <ShieldCheck className="size-5" />
                    </span>
                    {r.isSystem && (
                      <StatusBadge tone="primary" dot={false}>
                        <Lock className="size-3" /> System
                      </StatusBadge>
                    )}
                  </div>
                  <div>
                    <p className="text-title-md">{r.name}</p>
                    <p className="mt-1 line-clamp-2 text-body-md text-on-surface-variant">{r.description || "No description"}</p>
                  </div>
                  <div className="mt-auto flex items-center gap-4 text-body-sm text-on-surface-variant">
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="size-4" /> {r._count.users} {r._count.users === 1 ? "user" : "users"}
                    </span>
                    <span>{r.isSystem ? "All permissions" : `${r.permissions.length} permissions`}</span>
                  </div>
                </Link>
              ))}
        </div>
      )}
    </>
  )
}

export function RoleEditorPage() {
  const { id } = useParams()
  const isCreate = id === "new"
  const navigate = useNavigate()
  const confirm = useConfirm()
  const qc = useQueryClient()
  const { user: me, can } = useAuth()

  const catalogue = useQuery({ queryKey: ["permissions"], queryFn: () => apiData<ModuleDef[]>("/admin/permissions") })
  const role = useQuery({ queryKey: ["roles", id], queryFn: () => apiData<RoleRow>(`/admin/roles/${id}`), enabled: !isCreate })

  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [grants, setGrants] = useState<Set<string>>(new Set())
  const [initial, setInitial] = useState("")

  const [loaded, setLoaded] = useState<RoleRow | null>(null)
  if (role.data && role.data !== loaded) {
    setLoaded(role.data)
    setName(role.data.name)
    setDescription(role.data.description ?? "")
    const g = new Set(role.data.permissions.map((p) => key(p.module, p.action)))
    setGrants(g)
    setInitial(JSON.stringify([role.data.name, role.data.description ?? "", [...g].sort()]))
  }

  const isSystem = !!role.data?.isSystem
  const isOwnRole = !!role.data && role.data.id === me?.roleId && !me?.isSuperAdmin
  const readOnly = isSystem || isOwnRole || !can("roles", isCreate ? "create" : "update")
  const dirty = !readOnly && JSON.stringify([name, description, [...grants].sort()]) !== (isCreate ? JSON.stringify(["", "", []]) : initial)
  // Non-super-admins may only grant what they hold themselves (the API enforces this too).
  const grantable = (k: string) => !!me && (me.isSuperAdmin || me.permissions.includes(k))

  const groups = useMemo(() => {
    const mods = catalogue.data ?? []
    return (["content", "inbox", "administration"] as const)
      .map((g) => ({ group: g, modules: mods.filter((m) => m.group === g) }))
      .filter((g) => g.modules.length)
  }, [catalogue.data])

  const toggle = (k: string, on: boolean) =>
    setGrants((prev) => {
      const next = new Set(prev)
      const [mod] = k.split(":")
      if (on) {
        next.add(k)
        if (!k.endsWith(":view")) next.add(key(mod!, "view")) // any write implies view
      } else {
        next.delete(k)
        if (k.endsWith(":view")) ACTIONS.forEach((a) => next.delete(key(mod!, a))) // no view → nothing else
      }
      return next
    })
  const setModule = (m: ModuleDef, on: boolean) =>
    setGrants((prev) => {
      const next = new Set(prev)
      m.actions.forEach((a) => (on && grantable(key(m.key, a)) ? next.add(key(m.key, a)) : !on && next.delete(key(m.key, a))))
      return next
    })
  const setAll = (on: boolean) =>
    setGrants(() => {
      if (!on) return new Set()
      return new Set((catalogue.data ?? []).flatMap((m) => m.actions.map((a) => key(m.key, a))).filter(grantable))
    })

  const save = useMutation({
    mutationFn: () => {
      const body = {
        name: name.trim(),
        description: description.trim() || undefined,
        permissions: [...grants].map((g) => {
          const [module, action] = g.split(":")
          return { module, action }
        }),
      }
      return isCreate ? apiData<RoleRow>("/admin/roles", { method: "POST", body }) : apiData<RoleRow>(`/admin/roles/${id}`, { method: "PATCH", body })
    },
    onSuccess: (saved) => {
      toast.success(isCreate ? "Role created" : "Role saved")
      void qc.invalidateQueries({ queryKey: ["roles"] })
      setInitial(JSON.stringify([saved.name, saved.description ?? "", saved.permissions.map((p) => key(p.module, p.action)).sort()]))
      if (isCreate) void navigate(`/roles/${saved.id}`, { replace: true })
    },
    onError: (e) => toast.error(errorMessage(e)),
  })
  const remove = useMutation({
    mutationFn: () => apiData(`/admin/roles/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Role deleted")
      void qc.invalidateQueries({ queryKey: ["roles"] })
      void navigate("/roles")
    },
    onError: (e) => toast.error(errorMessage(e)),
  })

  if ((!isCreate && role.isLoading) || catalogue.isLoading) return <Skeleton className="h-96 rounded-[20px]" />
  if (role.error || catalogue.error) return <ErrorState message={errorMessage(role.error ?? catalogue.error)} />

  const total = (catalogue.data ?? []).reduce((n, m) => n + m.actions.length, 0)
  return (
    <>
      <NavigationGuard dirty={dirty && !save.isPending} />
      <PageHeader
        back={{ to: "/roles", label: "Roles & permissions" }}
        title={isCreate ? "New role" : role.data!.name}
        description={
          isSystem
            ? "The Super Admin role always has every permission and can’t be changed."
            : isOwnRole
              ? "This is your own role — ask a Super Admin to change it."
              : "Choose what people with this role can see and do in each module."
        }
        actions={
          <>
            {!isCreate && !isSystem && can("roles", "delete") && (
              <Button
                variant="destructive"
                onClick={async () => {
                  const users = role.data!._count.users
                  if (users > 0) return toast.error(`Move the ${users} user(s) with this role to another role first.`)
                  if (await confirm({ title: `Delete the ${role.data!.name} role?` })) remove.mutate()
                }}
              >
                <Trash2 /> Delete
              </Button>
            )}
            {!readOnly && (
              <Button onClick={() => (name.trim() ? save.mutate() : toast.error("Give the role a name"))} disabled={save.isPending || !dirty}>
                {save.isPending ? <Loader2 className="animate-spin" /> : <Save />} {isCreate ? "Create role" : "Save changes"}
              </Button>
            )}
          </>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
        <FormSection title="Details">
          <FormField label="Name" htmlFor="role-name" required>
            <Input id="role-name" value={name} onChange={(e) => setName(e.target.value)} disabled={readOnly} maxLength={80} placeholder="e.g. Sales" />
          </FormField>
          <FormField label="Description" htmlFor="role-desc">
            <Textarea id="role-desc" value={description} onChange={(e) => setDescription(e.target.value)} disabled={readOnly} rows={3} maxLength={255} />
          </FormField>
          <p className="text-body-sm text-on-surface-variant">
            {isSystem ? total : grants.size} of {total} permissions granted.
          </p>
        </FormSection>

        <section className="overflow-hidden rounded-[20px] border border-border bg-card">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
            <div>
              <h2 className="text-title-md">Permissions</h2>
              <p className="text-body-sm text-on-surface-variant">Create, update or delete automatically include view.</p>
            </div>
            {!readOnly && (
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setAll(false)}>
                  Clear
                </Button>
                <Button variant="outline" size="sm" onClick={() => setAll(true)}>
                  Select all
                </Button>
              </div>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-body-md">
              <thead>
                <tr className="border-b border-border bg-surface-dim/60 text-label-sm text-on-surface-variant">
                  <th scope="col" className="h-11 px-5 text-left font-semibold">
                    Module
                  </th>
                  {ACTIONS.map((a) => (
                    <th key={a} scope="col" className="w-24 px-2 text-center font-semibold capitalize">
                      {a}
                    </th>
                  ))}
                  <th scope="col" className="w-20 px-2 text-center font-semibold">
                    All
                  </th>
                </tr>
              </thead>
              {groups.map(({ group, modules }) => (
                <tbody key={group}>
                  <tr>
                    <th colSpan={6} scope="colgroup" className="bg-surface px-5 pt-4 pb-1 text-left text-caption tracking-wide text-on-surface-muted uppercase">
                      {GROUP_LABEL[group]}
                    </th>
                  </tr>
                  {modules.map((m) => {
                    const all = m.actions.every((a) => isSystem || grants.has(key(m.key, a)))
                    return (
                      <tr key={m.key} className="border-b border-border last:border-0 hover:bg-surface-dim/50">
                        <th scope="row" className="px-5 py-3 text-left text-label-md font-medium">
                          {m.label}
                        </th>
                        {ACTIONS.map((a) => {
                          const k = key(m.key, a)
                          const supported = m.actions.includes(a)
                          return (
                            <td key={a} className="px-2 py-3 text-center">
                              {supported ? (
                                <Checkbox
                                  checked={isSystem || grants.has(k)}
                                  disabled={readOnly || !grantable(k)}
                                  onCheckedChange={(c) => toggle(k, c === true)}
                                  aria-label={`${m.label}: ${a}`}
                                  className="size-5"
                                />
                              ) : (
                                <span className="text-on-surface-muted" aria-label="Not applicable">
                                  —
                                </span>
                              )}
                            </td>
                          )
                        })}
                        <td className="px-2 py-3 text-center">
                          <Checkbox
                            checked={all}
                            disabled={readOnly}
                            onCheckedChange={(c) => setModule(m, c === true)}
                            aria-label={`${m.label}: all`}
                            className={cn("size-5", all && "data-[state=checked]:bg-on-primary-container")}
                          />
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              ))}
            </table>
          </div>
        </section>
      </div>
    </>
  )
}
