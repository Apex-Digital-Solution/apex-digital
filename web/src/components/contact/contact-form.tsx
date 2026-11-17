"use client"

import { CheckCircle2, Loader2, Send } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useId, useRef, useState, type FormEvent } from "react"
import { PUBLIC_API_URL, TURNSTILE_SITE_KEY } from "@/lib/config"
import type { Dictionary, Locale } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import { Turnstile, type TurnstileHandle } from "./turnstile"

type Labels = Dictionary["contact"]["form"]
type Errors = Partial<Record<"name" | "email" | "message" | "turnstile" | "form", string>>

/** Shared control styling; the corner radius is set per control (pill inputs, rounded textarea). */
const control =
  "w-full border border-outline bg-surface px-5 text-[15px] text-ink outline-none transition-colors placeholder:text-ink-muted focus:border-primary focus:ring-4 focus:ring-primary-container-pale aria-invalid:border-danger aria-invalid:ring-danger-container"
const field = cn(control, "h-12 rounded-full")
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function ContactForm({
  locale,
  labels,
  services,
  submitLabel,
}: {
  locale: Locale
  labels: Labels
  services: string[]
  submitLabel?: string | null
}) {
  const id = useId()
  const turnstile = useRef<TurnstileHandle>(null)
  const [token, setToken] = useState<string | null>(null)
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle")

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>
    const next: Errors = {}
    if (!data.name?.trim()) next.name = labels.required
    if (!EMAIL.test(data.email?.trim() ?? "")) next.email = labels.invalidEmail
    if ((data.message?.trim().length ?? 0) < 10) next.message = labels.tooShort
    if (TURNSTILE_SITE_KEY && !token) next.turnstile = labels.verify
    setErrors(next)
    if (Object.keys(next).length) {
      form.querySelector<HTMLElement>("[aria-invalid=true]")?.focus()
      return
    }

    setStatus("sending")
    try {
      const res = await fetch(`${PUBLIC_API_URL}/public/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          phone: data.phone || undefined,
          company: data.company || undefined,
          service: data.service || undefined,
          budget: data.budget || undefined,
          message: data.message,
          website: data.website || undefined, // honeypot
          locale,
          turnstileToken: token ?? "",
        }),
      })
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { message?: string | string[] } | null
        const msg = res.status === 429 ? labels.rateLimited : Array.isArray(body?.message) ? body!.message[0] : (body?.message ?? labels.error)
        throw new Error(msg)
      }
      form.reset()
      setStatus("sent")
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : labels.error })
      setStatus("idle")
    } finally {
      turnstile.current?.reset()
    }
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      {status === "sent" ? (
        <motion.div
          key="sent"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          className="flex flex-col items-center py-12 text-center"
          role="status"
        >
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.1 }}>
            <CheckCircle2 className="size-16 text-success" strokeWidth={1.5} />
          </motion.span>
          <h3 className="mt-6 text-headline-md font-extrabold">{labels.successTitle}</h3>
          <p className="mt-3 max-w-sm text-body-lg text-ink-variant">{labels.successText}</p>
          <button type="button" onClick={() => setStatus("idle")} className="mt-8 cursor-pointer font-semibold text-primary underline-offset-4 hover:underline">
            {labels.another}
          </button>
        </motion.div>
      ) : (
        <motion.form key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onSubmit={onSubmit} noValidate className="grid gap-5 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label htmlFor={`${id}-name`} className="text-[14px] font-semibold">
              {labels.name} <span className="text-danger">*</span>
            </label>
            <input id={`${id}-name`} name="name" autoComplete="name" maxLength={120} aria-invalid={!!errors.name} className={field} />
            {errors.name && <p className="text-[13px] text-danger">{errors.name}</p>}
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor={`${id}-email`} className="text-[14px] font-semibold">
              {labels.email} <span className="text-danger">*</span>
            </label>
            <input id={`${id}-email`} name="email" type="email" autoComplete="email" maxLength={191} aria-invalid={!!errors.email} className={field} />
            {errors.email && <p className="text-[13px] text-danger">{errors.email}</p>}
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor={`${id}-phone`} className="text-[14px] font-semibold">
              {labels.phone}
            </label>
            <input id={`${id}-phone`} name="phone" type="tel" autoComplete="tel" maxLength={20} className={field} />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor={`${id}-company`} className="text-[14px] font-semibold">
              {labels.company}
            </label>
            <input id={`${id}-company`} name="company" autoComplete="organization" maxLength={160} className={field} />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor={`${id}-service`} className="text-[14px] font-semibold">
              {labels.service}
            </label>
            <select id={`${id}-service`} name="service" defaultValue="" className={cn(field, "cursor-pointer appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23475569%22 stroke-width=%222%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[length:18px] bg-[right_1.1rem_center] bg-no-repeat pr-12")}>
              <option value="">{labels.servicePlaceholder}</option>
              {services.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor={`${id}-budget`} className="text-[14px] font-semibold">
              {labels.budget}
            </label>
            <select id={`${id}-budget`} name="budget" defaultValue="" className={cn(field, "cursor-pointer appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23475569%22 stroke-width=%222%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[length:18px] bg-[right_1.1rem_center] bg-no-repeat pr-12")}>
              <option value="">—</option>
              {labels.budgets.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-2 sm:col-span-2">
            <label htmlFor={`${id}-message`} className="text-[14px] font-semibold">
              {labels.message} <span className="text-danger">*</span>
            </label>
            <textarea
              id={`${id}-message`}
              name="message"
              rows={5}
              maxLength={5000}
              placeholder={labels.messagePlaceholder}
              aria-invalid={!!errors.message}
              className={cn(control, "min-h-36 resize-y rounded-[22px] py-4 leading-relaxed")}
            />
            {errors.message && <p className="text-[13px] text-danger">{errors.message}</p>}
          </div>

          {/* Honeypot: invisible to people, tempting to bots. */}
          <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label htmlFor={`${id}-website`}>Website</label>
            <input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" />
          </div>

          <div className="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-end sm:justify-between">
            {TURNSTILE_SITE_KEY ? (
              <div>
                <Turnstile ref={turnstile} siteKey={TURNSTILE_SITE_KEY} onToken={setToken} language={locale === "en" ? "en" : "auto"} />
                {errors.turnstile && <p className="mt-1 text-[13px] text-danger">{errors.turnstile}</p>}
              </div>
            ) : (
              <span />
            )}
            <button
              type="submit"
              disabled={status === "sending"}
              className="inline-flex h-13 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-8 text-[15px] font-semibold whitespace-nowrap text-white shadow-[0_10px_24px_-10px_rgb(0_102_204/0.65)] transition-colors hover:bg-primary-strong disabled:cursor-wait disabled:opacity-70"
            >
              {status === "sending" ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
              {status === "sending" ? labels.sending : (submitLabel ?? labels.submit)}
            </button>
          </div>
          {errors.form && (
            <p role="alert" className="rounded-2xl border border-danger/20 bg-danger-container px-4 py-3 text-[14px] text-danger sm:col-span-2">
              {errors.form}
            </p>
          )}
          <p className="text-[13px] text-ink-muted sm:col-span-2">{labels.privacy}</p>
        </motion.form>
      )}
    </AnimatePresence>
  )
}
