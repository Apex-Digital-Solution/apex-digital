import { ShieldAlert } from "lucide-react"
import type { ReactNode } from "react"
import { Link, Navigate, useLocation } from "react-router"
import { BrandMark } from "@/components/layout/brand-logo"
import { Button } from "@/components/ui/button"
import type { PermissionAction, PermissionModule } from "@/lib/types"
import { useAuth } from "./auth-context"

export function FullPageLoader() {
  return (
    <div className="grid min-h-dvh place-items-center bg-background" role="status" aria-label="Loading">
      <BrandMark className="size-12 animate-pulse" />
    </div>
  )
}

/** Redirects anonymous visitors to the login page, remembering where they were going. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, initialising } = useAuth()
  const location = useLocation()
  if (initialising) return <FullPageLoader />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  return children
}

/** Renders children only if the user holds `module:action`; otherwise a friendly 403. */
export function RequirePermission({
  module,
  action = "view",
  children,
}: {
  module: PermissionModule
  action?: PermissionAction
  children: ReactNode
}) {
  const { can } = useAuth()
  if (can(module, action)) return children
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-24 text-center">
      <div className="grid size-14 place-items-center rounded-2xl bg-caution-container text-caution-strong">
        <ShieldAlert className="size-7" />
      </div>
      <h1 className="text-title-lg">You don’t have access to this page</h1>
      <p className="text-on-surface-variant">
        Your role doesn’t include permission to {action} this section. Ask a Super Admin if you need it.
      </p>
      <Button asChild variant="outline">
        <Link to="/">Back to dashboard</Link>
      </Button>
    </div>
  )
}
