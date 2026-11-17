import type { TokenResponse } from "./types"

export const API_URL = (import.meta.env.VITE_API_URL ?? "http://localhost:4000/api/v1").replace(/\/$/, "")
export const WEBSITE_URL = (import.meta.env.VITE_WEBSITE_URL ?? "http://localhost:3000").replace(/\/$/, "")

/** Error thrown for any non-2xx response, carrying the API's error envelope. */
export class ApiError extends Error {
  readonly status: number
  readonly messages: string[]

  constructor(status: number, message: string | string[]) {
    const messages = Array.isArray(message) ? message : [message]
    super(messages[0] ?? "Request failed")
    this.status = status
    this.messages = messages
  }
}

/* ── Access token lives in memory only; the refresh token is an httpOnly cookie. ── */

let accessToken: string | null = null
let refreshInFlight: Promise<TokenResponse | null> | null = null
type SessionListener = (session: TokenResponse | null) => void
const listeners = new Set<SessionListener>()

export const session = {
  get token() {
    return accessToken
  },
  set(next: TokenResponse | null) {
    accessToken = next?.accessToken ?? null
    listeners.forEach((l) => l(next))
  },
  subscribe(listener: SessionListener) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
}

/**
 * Exchanges the refresh cookie for a new access token. Concurrent callers share one
 * request — the server rotates the cookie on every call.
 */
export function refreshSession(): Promise<TokenResponse | null> {
  refreshInFlight ??= (async () => {
    try {
      const res = await fetch(`${API_URL}/auth/refresh`, { method: "POST", credentials: "include" })
      if (!res.ok) {
        session.set(null)
        return null
      }
      const body = (await res.json()) as { data: TokenResponse }
      session.set(body.data)
      return body.data
    } catch {
      return null
    } finally {
      setTimeout(() => (refreshInFlight = null), 0)
    }
  })()
  return refreshInFlight
}

type Query = Record<string, string | number | boolean | undefined | null>

export interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE"
  body?: unknown
  form?: FormData
  query?: Query
  signal?: AbortSignal
  /** Send cookies (auth endpoints). */
  credentials?: boolean
}

function buildUrl(path: string, query?: Query) {
  const url = new URL(API_URL + path)
  Object.entries(query ?? {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v))
  })
  return url.toString()
}

async function send(path: string, opts: RequestOptions, token: string | null) {
  const headers: Record<string, string> = { Accept: "application/json" }
  if (token) headers.Authorization = `Bearer ${token}`
  if (opts.body !== undefined) headers["Content-Type"] = "application/json"
  return fetch(buildUrl(path, opts.query), {
    method: opts.method ?? "GET",
    headers,
    body: opts.form ?? (opts.body !== undefined ? JSON.stringify(opts.body) : undefined),
    signal: opts.signal,
    credentials: opts.credentials ? "include" : "same-origin",
  })
}

/** Calls the API and returns the parsed JSON body (`{ data, meta? }`). Retries once after a token refresh. */
export async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  let res = await send(path, opts, accessToken)
  if (res.status === 401 && !path.startsWith("/auth/")) {
    const refreshed = await refreshSession()
    if (refreshed) res = await send(path, opts, refreshed.accessToken)
  }

  const text = await res.text()
  const json = text ? (JSON.parse(text) as unknown) : null
  if (!res.ok) {
    const message = (json as { message?: string | string[] } | null)?.message ?? res.statusText
    throw new ApiError(res.status, message)
  }
  return json as T
}

/** Shorthand returning only `data`. */
export async function apiData<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  return (await request<{ data: T }>(path, opts)).data
}

/** Human-readable text for toasts. */
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 429) return "Too many requests. Please wait a moment and try again."
    return error.messages.slice(0, 3).join(" · ")
  }
  if (error instanceof Error) return error.message
  return "Something went wrong"
}
