"use client"

import { ArrowLeft, ArrowRight, Star } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useEffect, useState, type ReactNode } from "react"
import { cn } from "@/lib/utils"

export interface TestimonialItem {
  id: number
  quote: string
  authorName: string
  authorRole: string
  company: string | null
  rating: number
  avatar: ReactNode
}

const EASE = [0.22, 1, 0.36, 1] as const

/** One large quote at a time, auto-advancing (paused on hover/focus), with keyboard-accessible controls. */
export function TestimonialSlider({ items, labels }: { items: TestimonialItem[]; labels: { prev: string; next: string } }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const count = items.length

  useEffect(() => {
    if (paused || count < 2) return
    const t = setTimeout(() => setIndex((i) => (i + 1) % count), 7000)
    return () => clearTimeout(t)
  }, [index, paused, count])

  if (!count) return null
  const t = items[index]!

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <svg viewBox="0 0 48 36" className="h-10 w-14 text-primary" aria-hidden>
        <path fill="currentColor" d="M0 36V22.4C0 9.6 6.3 2.1 18.8 0l2 4.6C14 6.6 10.6 10.6 10.4 16.4H20V36H0Zm28 0V22.4C28 9.6 34.3 2.1 46.8 0l2 4.6C42 6.6 38.6 10.6 38.4 16.4H48V36H28Z" />
      </svg>
      <div className="relative mt-8 min-h-[280px] sm:min-h-[240px]" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.figure
            key={t.id}
            initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -12, filter: "blur(6px)" }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            <blockquote className="text-[clamp(1.35rem,2.4vw,2rem)] leading-snug font-semibold tracking-tight text-balance text-ink">“{t.quote}”</blockquote>
            <figcaption className="mt-9 flex items-center gap-4">
              <span className="relative size-14 shrink-0 overflow-hidden rounded-full border border-hairline bg-surface-container">{t.avatar}</span>
              <span>
                <span className="block text-[16px] font-bold text-ink">{t.authorName}</span>
                <span className="block text-[14px] text-ink-variant">{[t.authorRole, t.company].filter(Boolean).join(", ")}</span>
              </span>
              <span className="ml-auto hidden items-center gap-0.5 text-caution sm:flex" aria-label={`${t.rating}/5`}>
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} className={cn("size-4", i < t.rating ? "fill-current" : "opacity-25")} />
                ))}
              </span>
            </figcaption>
          </motion.figure>
        </AnimatePresence>
      </div>
      {count > 1 && (
        <div className="mt-10 flex items-center gap-5">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setIndex((i) => (i - 1 + count) % count)}
              aria-label={labels.prev}
              className="grid size-12 cursor-pointer place-items-center rounded-full border border-outline text-ink transition-colors hover:border-primary hover:bg-primary hover:text-white"
            >
              <ArrowLeft className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((i) => (i + 1) % count)}
              aria-label={labels.next}
              className="grid size-12 cursor-pointer place-items-center rounded-full border border-outline text-ink transition-colors hover:border-primary hover:bg-primary hover:text-white"
            >
              <ArrowRight className="size-5" />
            </button>
          </div>
          <div className="flex flex-1 gap-1.5" role="tablist">
            {items.map((item, i) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`${i + 1} / ${count}`}
                onClick={() => setIndex(i)}
                className="relative h-1 flex-1 cursor-pointer overflow-hidden rounded-full bg-hairline"
              >
                {i === index && (
                  <motion.span
                    key={`${item.id}-${paused}`}
                    className="absolute inset-y-0 left-0 rounded-full bg-primary"
                    initial={{ width: paused ? "100%" : "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: paused ? 0 : 7, ease: "linear" }}
                  />
                )}
                {i < index && <span className="absolute inset-0 rounded-full bg-primary/40" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
