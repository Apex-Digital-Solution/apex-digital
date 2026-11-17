import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation } from "@tanstack/react-query"
import { KeyRound, Loader2, Save } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import { useAuth } from "@/auth/auth-context"
import { PageHeader } from "@/components/admin/page-header"
import { StatusBadge } from "@/components/admin/status-badge"
import { FormField, FormSection } from "@/components/form/form-field"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ApiError, apiData, errorMessage } from "@/lib/api"
import { PASSWORD_HINT, PASSWORD_RULE } from "../users/users-page"

const profileSchema = z.object({ name: z.string().trim().min(1, "Name is required").max(120) })
const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: z.string().regex(PASSWORD_RULE, PASSWORD_HINT),
    confirm: z.string(),
  })
  .refine((v) => v.newPassword === v.confirm, { path: ["confirm"], message: "Passwords don’t match" })

export function ProfilePage() {
  const { user, refreshUser } = useAuth()
  const profile = useForm({ resolver: zodResolver(profileSchema), values: { name: user?.name ?? "" } })
  const password = useForm({ resolver: zodResolver(passwordSchema), defaultValues: { currentPassword: "", newPassword: "", confirm: "" } })

  const saveProfile = useMutation({
    mutationFn: (v: { name: string }) => apiData("/auth/me", { method: "PATCH", body: v }),
    onSuccess: async () => {
      await refreshUser()
      toast.success("Profile updated")
    },
    onError: (e) => toast.error(errorMessage(e)),
  })
  const changePassword = useMutation({
    mutationFn: (v: z.infer<typeof passwordSchema>) =>
      apiData("/auth/me/password", { method: "PATCH", body: { currentPassword: v.currentPassword, newPassword: v.newPassword }, credentials: true }),
    onSuccess: () => {
      password.reset()
      toast.success("Password changed — other devices have been signed out")
    },
    onError: (e) => {
      if (e instanceof ApiError && /current password/i.test(e.message)) password.setError("currentPassword", { message: e.message })
      toast.error(errorMessage(e))
    },
  })

  return (
    <>
      <PageHeader title="My profile" description="Your account details and password." />
      <div className="grid max-w-4xl gap-6 lg:grid-cols-2">
        <FormSection title="Account">
          <form noValidate onSubmit={profile.handleSubmit((v) => saveProfile.mutate(v))} className="flex flex-col gap-5">
            <FormField label="Name" htmlFor="p-name" error={profile.formState.errors.name?.message}>
              <Input id="p-name" {...profile.register("name")} />
            </FormField>
            <FormField label="E-mail" hint="Ask a Super Admin to change your sign-in e-mail.">
              <Input value={user?.email ?? ""} readOnly disabled />
            </FormField>
            <div className="flex items-center justify-between gap-3">
              <span className="text-body-sm text-on-surface-variant">
                Role: <StatusBadge tone="primary" dot={false}>{user?.roleName}</StatusBadge>
              </span>
              <Button type="submit" disabled={saveProfile.isPending || !profile.formState.isDirty}>
                {saveProfile.isPending ? <Loader2 className="animate-spin" /> : <Save />} Save
              </Button>
            </div>
          </form>
        </FormSection>

        <FormSection title="Change password" description="Signs you out of every other device.">
          <form noValidate onSubmit={password.handleSubmit((v) => changePassword.mutate(v))} className="flex flex-col gap-5">
            <FormField label="Current password" htmlFor="p-current" error={password.formState.errors.currentPassword?.message}>
              <Input id="p-current" type="password" autoComplete="current-password" {...password.register("currentPassword")} />
            </FormField>
            <FormField label="New password" htmlFor="p-new" error={password.formState.errors.newPassword?.message} hint={PASSWORD_HINT}>
              <Input id="p-new" type="password" autoComplete="new-password" {...password.register("newPassword")} />
            </FormField>
            <FormField label="Confirm new password" htmlFor="p-confirm" error={password.formState.errors.confirm?.message}>
              <Input id="p-confirm" type="password" autoComplete="new-password" {...password.register("confirm")} />
            </FormField>
            <Button type="submit" className="self-end" disabled={changePassword.isPending}>
              {changePassword.isPending ? <Loader2 className="animate-spin" /> : <KeyRound />} Update password
            </Button>
          </form>
        </FormSection>
      </div>
    </>
  )
}
