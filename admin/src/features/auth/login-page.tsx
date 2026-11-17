import { zodResolver } from "@hookform/resolvers/zod"
import { Eye, EyeOff, Loader2, LockKeyhole, Mail } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { Navigate, useLocation, useNavigate } from "react-router"
import { z } from "zod"
import { useAuth } from "@/auth/auth-context"
import { BrandLogo } from "@/components/layout/brand-logo"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { errorMessage } from "@/lib/api"
import { useBrand } from "@/lib/site"
import { cn } from "@/lib/utils"
import "@fontsource-variable/inter"

const schema = z.object({
  email: z.string().trim().min(1, "Enter your e-mail").pipe(z.email("Enter a valid e-mail address")),
  password: z.string().min(1, "Enter your password"),
})
type Values = z.infer<typeof schema>

/** Login input: 48px, 12px radius, POS outline (DESIGN.md › Geometry). */
const loginInput =
  "h-12 w-full rounded-[12px] border border-[#D9D9D9] bg-white pr-4 pl-11 text-[15px] text-on-surface outline-none transition-colors placeholder:text-[#999999] focus:border-primary focus:ring-3 focus:ring-primary-container-pale aria-invalid:border-danger aria-invalid:ring-danger-container"

export function LoginPage() {
  const { user, login, initialising } = useAuth()
  const { name } = useBrand()
  const navigate = useNavigate()
  const location = useLocation()
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: "", password: "" } })

  const from = (location.state as { from?: string } | null)?.from ?? "/"
  if (!initialising && user) return <Navigate to={from} replace />

  const onSubmit = handleSubmit(async (values) => {
    setError(null)
    try {
      await login(values.email, values.password)
      void navigate(from, { replace: true })
    } catch (err) {
      setError(errorMessage(err))
    }
  })

  return (
    <div className="grid min-h-dvh bg-surface lg:grid-cols-[1fr_1.05fr]" style={{ fontFamily: "'Inter Variable', var(--font-sans)" }}>
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <BrandLogo />
        <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-12">
          <h1 className="text-headline-lg text-on-surface">Welcome back</h1>
          <p className="mt-2 text-body-lg text-[#565656]">Sign in to manage the {name} website.</p>

          <form onSubmit={onSubmit} noValidate className="mt-10 flex flex-col gap-5">
            {error && (
              <div role="alert" className="rounded-[12px] border border-danger/20 bg-danger-container-pale px-4 py-3 text-body-md text-danger-strong">
                {error}
              </div>
            )}
            <div className="flex flex-col gap-2">
              <Label htmlFor="email" className="text-label-md text-on-surface">
                E-mail
              </Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-[#999999]" />
                <input
                  id="email"
                  type="email"
                  autoComplete="username"
                  placeholder="you@company.com"
                  aria-invalid={!!errors.email}
                  className={loginInput}
                  {...register("email")}
                />
              </div>
              {errors.email && <p className="text-body-sm text-danger">{errors.email.message}</p>}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="password" className="text-label-md text-on-surface">
                Password
              </Label>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-[#999999]" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••••"
                  aria-invalid={!!errors.password}
                  className={cn(loginInput, "pr-12")}
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute top-1/2 right-2 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-[8px] text-[#999999] hover:bg-surface-container hover:text-on-surface"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
                </button>
              </div>
              {errors.password && <p className="text-body-sm text-danger">{errors.password.message}</p>}
            </div>

            <Button type="submit" variant="pos" className="mt-2 h-12 text-[15px]" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="animate-spin" />}
              Sign in
            </Button>
          </form>
          <p className="mt-8 text-body-sm text-[#999999]">
            Protected area. Too many failed attempts will temporarily lock the account.
          </p>
        </div>
      </div>

      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-[#0052A3] lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(255,255,255,0.12),transparent_45%)]" />
        <div className="relative flex h-full flex-col justify-between p-14 text-white">
          <div className="flex flex-col gap-4">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="h-12 rounded-[16px]"
                style={{
                  width: `${62 - i * 6}%`,
                  marginLeft: `${18 - i * 9}%`,
                  background: ["#FFFFFF", "#99C2EB", "rgba(204,224,245,0.55)"][i],
                  animation: `login-bar 700ms cubic-bezier(.2,.8,.2,1) ${120 * i}ms both`,
                }}
              />
            ))}
          </div>
          <div className="max-w-md">
            <p className="text-caption tracking-[0.18em] text-primary-container-strong uppercase">Content studio</p>
            <p className="mt-4 text-headline-md text-white">
              Every word, image and link on your website — managed in one place, in English and Myanmar.
            </p>
          </div>
        </div>
        <style>{`@keyframes login-bar { from { opacity: 0; transform: translateX(-24px) } to { opacity: 1; transform: none } }`}</style>
      </div>
    </div>
  )
}
