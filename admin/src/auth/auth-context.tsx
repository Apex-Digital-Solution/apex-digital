import { useQueryClient } from "@tanstack/react-query"
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { API_URL, apiData, refreshSession, session } from "@/lib/api"
import type { AuthUser, PermissionAction, PermissionModule, TokenResponse } from "@/lib/types"

interface AuthState {
  user: AuthUser | null
  /** True until the initial silent refresh finishes. */
  initialising: boolean
  login(email: string, password: string): Promise<void>
  logout(): Promise<void>
  refreshUser(): Promise<void>
  can(module: PermissionModule, action?: PermissionAction): boolean
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [user, setUser] = useState<AuthUser | null>(null)
  const [initialising, setInitialising] = useState(true)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  // Keep React state in sync with the in-memory session and refresh shortly before expiry.
  useEffect(
    () =>
      session.subscribe((next: TokenResponse | null) => {
        setUser(next?.user ?? null)
        clearTimeout(timer.current)
        if (next) {
          const ms = Math.max(30, next.expiresIn - 60) * 1000
          timer.current = setTimeout(() => void refreshSession(), ms)
        }
      }),
    [],
  )

  // Restore the session from the refresh cookie on first load.
  useEffect(() => {
    void refreshSession().finally(() => setInitialising(false))
    return () => clearTimeout(timer.current)
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const data = await apiData<TokenResponse>("/auth/login", {
      method: "POST",
      body: { email, password },
      credentials: true,
    })
    session.set(data)
  }, [])

  const logout = useCallback(async () => {
    try {
      await fetch(`${API_URL}/auth/logout`, { method: "POST", credentials: "include" })
    } finally {
      session.set(null)
      queryClient.clear()
    }
  }, [queryClient])

  const refreshUser = useCallback(async () => {
    const me = await apiData<AuthUser>("/auth/me")
    setUser(me)
  }, [])

  const can = useCallback(
    (module: PermissionModule, action: PermissionAction = "view") =>
      !!user && (user.isSuperAdmin || user.permissions.includes(`${module}:${action}`)),
    [user],
  )

  const value = useMemo(
    () => ({ user, initialising, login, logout, refreshUser, can }),
    [user, initialising, login, logout, refreshUser, can],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>")
  return ctx
}
