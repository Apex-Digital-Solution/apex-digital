"use client"

import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState, type ReactNode } from "react"
import type { Locale } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import { LanguageSwitch } from "./language-switch"

export interface NavLinkItem {
  key: string
  href: string
  label: string
}
export interface ServiceLinkItem {
  href: string
  title: string
  icon: ReactNode
}

const EASE = [0.22, 1, 0.36, 1] as const

export function SiteHeader({
  locale,
  logo,
  links,
  services,
  start,
  labels,
}: {
  locale: Locale
  logo: ReactNode
  links: NavLinkItem[]
  services: ServiceLinkItem[]
  start: { href: string; label: string }
  labels: { menu: string; close: string; language: string; home: string }
}) {
  const pathname = usePathname() ?? ""
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [servicesOpen, setServicesOpen] = useState(false)
  const [lastPath, setLastPath] = useState(pathname)

  // Close menus when the route changes.
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setOpen(false)
    setServicesOpen(false)
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && (setOpen(false), setServicesOpen(false))
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  useEffect(() => {
    if (!open) return
    const desktop = window.matchMedia("(min-width: 64rem)")
    const root = document.documentElement
    const previousOverflow = root.style.overflow
    const onResize = () => {
      if (desktop.matches) setOpen(false)
    }
    root.style.overflow = "hidden"
    desktop.addEventListener("change", onResize)
    return () => {
      root.style.overflow = previousOverflow
      desktop.removeEventListener("change", onResize)
    }
  }, [open])

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`)
  const startExternal = /^https?:/i.test(start.href)

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-300",
        scrolled || open ? "bg-surface/85 shadow-[0_1px_0_rgb(15_23_42/0.06)] backdrop-blur-xl" : "bg-transparent",
      )}
    >
      <div className="mx-auto flex h-[72px] w-full max-w-[1240px] items-center gap-6 px-5 sm:px-8">
        <Link href={`/${locale}`} aria-label={labels.home} className="relative z-10 shrink-0">
          {logo}
        </Link>

        <nav aria-label="Main" className="ml-auto hidden items-center gap-0.5 lg:flex xl:gap-1">
          {links.map((link) =>
            link.key === "services" && services.length ? (
              <div key={link.key} className="relative" onMouseEnter={() => setServicesOpen(true)} onMouseLeave={() => setServicesOpen(false)}>
                <Link
                  href={link.href}
                  aria-expanded={servicesOpen}
                  onFocus={() => setServicesOpen(true)}
                  className={cn(
                    "flex h-10 items-center gap-1 rounded-full px-3 text-[14px] font-semibold whitespace-nowrap transition-colors xl:px-4",
                    isActive(link.href) ? "text-primary" : "text-ink-variant hover:text-ink",
                  )}
                >
                  {link.label}
                  <ChevronDown className={cn("size-4 transition-transform duration-300", servicesOpen && "rotate-180")} />
                </Link>
                <AnimatePresence>
                  {servicesOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.22, ease: EASE }}
                      className="absolute top-full left-1/2 w-[560px] -translate-x-1/2 pt-3"
                    >
                      <div className="grid grid-cols-2 gap-1 rounded-2xl border border-hairline bg-surface p-2 shadow-[0_24px_60px_-20px_rgb(15_23_42/0.25)]">
                        {services.map((s) => (
                          <Link
                            key={s.href}
                            href={s.href}
                            onBlur={(e) => !e.currentTarget.parentElement?.contains(e.relatedTarget) && setServicesOpen(false)}
                            className="group flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-surface-dim"
                          >
                            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-container-pale text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                              {s.icon}
                            </span>
                            <span className="text-[14px] leading-snug font-semibold text-ink">{s.title}</span>
                          </Link>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                key={link.key}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn(
                  "relative flex h-10 items-center rounded-full px-3 text-[14px] font-semibold whitespace-nowrap transition-colors xl:px-4",
                  isActive(link.href) ? "text-primary" : "text-ink-variant hover:text-ink",
                )}
              >
                {link.label}
                {isActive(link.href) && (
                  <motion.span layoutId="nav-dot" className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-primary" />
                )}
              </Link>
            ),
          )}
        </nav>

        <div className="ml-auto flex items-center gap-3 lg:ml-2">
          <div className="hidden sm:block">
            <LanguageSwitch locale={locale} label={labels.language} />
          </div>
          <a
            href={start.href}
            {...(startExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="group hidden h-10 items-center gap-2 rounded-[10px] bg-primary pr-3 pl-4 text-[14px] font-semibold whitespace-nowrap text-white shadow-[0_8px_20px_-10px_rgb(0_102_204/0.7)] transition-colors hover:bg-primary-strong md:inline-flex"
          >
            {start.label}
            <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? labels.close : labels.menu}
            className="relative z-10 grid size-11 place-items-center rounded-full border border-hairline bg-surface text-ink lg:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-x-0 top-full z-40 h-[calc(100dvh-72px)] overflow-y-auto overscroll-contain bg-surface lg:hidden"
          >
            <nav aria-label="Mobile" className="flex min-h-full flex-col px-5 pt-6 pb-10 sm:px-8">
              <ul className="flex flex-col">
                {links.map((link, i) => (
                  <motion.li
                    key={link.key}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.04 * i, duration: 0.5, ease: EASE }}
                    className="border-b border-hairline"
                  >
                    <Link
                      href={link.href}
                      className={cn("flex items-center justify-between py-4 text-[26px] font-bold tracking-tight", isActive(link.href) ? "text-primary" : "text-ink")}
                    >
                      {link.label}
                      <ArrowUpRight className="size-5 text-ink-muted" />
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-auto flex flex-col gap-4 pt-10">
                <LanguageSwitch locale={locale} label={labels.language} />
                <a
                  href={start.href}
                  {...(startExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="flex h-13 items-center justify-center gap-2 rounded-[12px] bg-primary text-[15px] font-semibold text-white"
                >
                  {start.label} <ArrowUpRight className="size-4" />
                </a>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
