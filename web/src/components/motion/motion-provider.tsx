"use client"

import { MotionConfig } from "motion/react"
import type { ReactNode } from "react"

/** Honours the visitor's "reduce motion" preference for every animation. */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}
