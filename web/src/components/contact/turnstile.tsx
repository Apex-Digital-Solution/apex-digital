"use client"

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react"

declare global {
  interface Window {
    turnstile?: {
      render(el: HTMLElement, opts: Record<string, unknown>): string
      reset(id?: string): void
      remove(id?: string): void
    }
    __apexTurnstile?: Promise<void>
  }
}

const SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"

function loadScript() {
  if (window.turnstile) return Promise.resolve()
  window.__apexTurnstile ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement("script")
    s.src = SRC
    s.async = true
    s.defer = true
    s.onload = () => resolve()
    s.onerror = () => reject(new Error("Turnstile failed to load"))
    document.head.appendChild(s)
  })
  return window.__apexTurnstile
}

export interface TurnstileHandle {
  reset(): void
}

/** Cloudflare Turnstile "I'm not a robot" widget (verified again on the API). */
export const Turnstile = forwardRef<TurnstileHandle, { siteKey: string; onToken(token: string | null): void; language?: string }>(
  function Turnstile({ siteKey, onToken, language = "auto" }, ref) {
    const container = useRef<HTMLDivElement>(null)
    const widget = useRef<string | null>(null)
    const callback = useRef(onToken)
    useEffect(() => {
      callback.current = onToken
    })

    useImperativeHandle(ref, () => ({
      reset() {
        if (widget.current) window.turnstile?.reset(widget.current)
        callback.current(null)
      },
    }))

    useEffect(() => {
      let cancelled = false
      loadScript()
        .then(() => {
          if (cancelled || !container.current || !window.turnstile) return
          widget.current = window.turnstile.render(container.current, {
            sitekey: siteKey,
            theme: "light",
            language,
            appearance: "always",
            callback: (token: string) => callback.current(token),
            "expired-callback": () => callback.current(null),
            "error-callback": () => callback.current(null),
          })
        })
        .catch(() => callback.current(null))
      return () => {
        cancelled = true
        if (widget.current) window.turnstile?.remove(widget.current)
        widget.current = null
      }
    }, [siteKey, language])

    return <div ref={container} className="min-h-[65px]" />
  },
)
