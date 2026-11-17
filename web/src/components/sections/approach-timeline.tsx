"use client"

import { motion, useScroll, useSpring } from "motion/react"
import { useRef, type ReactNode } from "react"

export interface TimelineStep {
  id: number
  title: string
  description: string
  deliverables: string[] | null
  icon: ReactNode
}

const EASE = [0.22, 1, 0.36, 1] as const

/** Vertical process timeline whose connecting line draws itself as you scroll. */
export function ApproachTimeline({ steps, labels }: { steps: TimelineStep[]; labels: { step: string; deliverables: string } }) {
  const ref = useRef<HTMLOListElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] })
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 })

  return (
    <ol ref={ref} className="relative">
      <span className="absolute top-2 bottom-2 left-[27px] w-px bg-hairline" aria-hidden />
      <motion.span style={{ scaleY: progress }} className="absolute top-2 bottom-2 left-[27px] w-px origin-top bg-primary" aria-hidden />
      {steps.map((step, i) => (
        <motion.li
          key={step.id}
          initial={{ opacity: 0, x: 24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "0px 0px -15% 0px" }}
          transition={{ duration: 0.7, ease: EASE }}
          className="relative grid grid-cols-[56px_1fr] gap-5 pb-12 last:pb-0 sm:gap-7"
        >
          <span className="relative z-10 grid size-14 place-items-center rounded-2xl border border-hairline bg-surface text-primary shadow-[0_10px_24px_-16px_rgb(0_102_204/0.6)]">
            {step.icon}
          </span>
          <div className="pt-1">
            <p className="text-label font-bold tracking-[0.14em] text-primary uppercase">
              {labels.step} {String(i + 1).padStart(2, "0")}
            </p>
            <h3 className="mt-1.5 text-title-lg font-bold text-ink">{step.title}</h3>
            <p className="mt-2 max-w-xl text-body-md text-ink-variant">{step.description}</p>
            {step.deliverables && step.deliverables.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2" aria-label={labels.deliverables}>
                {step.deliverables.map((d) => (
                  <li key={d} className="rounded-full border border-hairline bg-surface-dim px-3 py-1 text-[12px] font-semibold text-ink-variant">
                    {d}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </motion.li>
      ))}
    </ol>
  )
}
