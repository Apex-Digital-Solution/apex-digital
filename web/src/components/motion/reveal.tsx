"use client"

import { motion, useInView, useMotionValue, useReducedMotion, useTransform, animate, type HTMLMotionProps } from "motion/react"
import { useEffect, useRef, type ReactNode } from "react"

const EASE = [0.22, 1, 0.36, 1] as const

/** Fades + lifts + un-blurs content as it scrolls into view (once). */
export function Reveal({
  children,
  delay = 0,
  y = 24,
  className,
  as = "div",
  ...rest
}: { children: ReactNode; delay?: number; y?: number; className?: string; as?: "div" | "li" | "section" | "article" } & Omit<
  HTMLMotionProps<"div">,
  "children"
>) {
  const reduce = useReducedMotion()
  const Cmp = motion[as] as typeof motion.div
  return (
    <Cmp
      className={className}
      initial={reduce ? false : { opacity: 0, y, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.8, delay, ease: EASE }}
      {...rest}
    >
      {children}
    </Cmp>
  )
}

/** Splits a headline into words that rise in one after another. Highlighted words get the brand colour. */
export function WordReveal({
  text,
  highlight = [],
  className,
  delay = 0,
  as: Tag = "h1",
}: {
  text: string
  highlight?: string[]
  className?: string
  delay?: number
  as?: "h1" | "h2" | "p"
}) {
  const reduce = useReducedMotion()
  const words = text.split(/\s+/).filter(Boolean)
  const marked = new Set(highlight.map((w) => w.toLowerCase()))
  return (
    <Tag className={className} aria-label={text}>
      {words.map((word, i) => {
        // keep combining marks (\p{M}) — Burmese vowel signs are marks, not letters
        const hot = marked.has(word.replace(/[^\p{L}\p{M}\p{N}]/gu, "").toLowerCase())
        return (
          <span key={`${word}-${i}`} className="inline-block overflow-hidden pb-[0.12em] align-bottom" aria-hidden>
            <motion.span
              className={hot ? "inline-block text-primary" : "inline-block"}
              initial={reduce ? false : { y: "105%", opacity: 0, filter: "blur(8px)" }}
              animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
              transition={{ duration: 0.9, delay: delay + i * 0.055, ease: EASE }}
            >
              {word}
            </motion.span>
            {i < words.length - 1 && " "}
          </span>
        )
      })}
    </Tag>
  )
}

/** Animated number that counts up when it first becomes visible. */
export function CountUp({ value, prefix = "", suffix = "", digits }: { value: number; prefix?: string; suffix?: string; digits?: (s: string) => string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" })
  const reduce = useReducedMotion()
  const mv = useMotionValue(reduce ? value : 0)
  const text = useTransform(mv, (v) => {
    const n = String(Math.round(v))
    return `${prefix}${digits ? digits(n) : n}${suffix}`
  })
  useEffect(() => {
    if (!inView || reduce) return
    const controls = animate(mv, value, { duration: 1.8, ease: EASE })
    return () => controls.stop()
  }, [inView, reduce, mv, value])
  return (
    <span ref={ref} className="tabular-nums">
      <motion.span>{text}</motion.span>
    </span>
  )
}
