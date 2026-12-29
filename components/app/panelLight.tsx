"use client"

import { useEffect, useRef } from "react"

const STEP_MS = 125

/**
 * Slow beams of light in the top of the main panel. They move 8 times a second
 * instead of 60: at this pace nobody sees the difference. They stand still while
 * the tab is hidden, and are left out on phones and for reduced motion.
 */
export function PanelLight() {
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const beams = box.current?.getAnimations({ subtree: true }) ?? []
    if (!beams.length) return
    beams.forEach((beam, index) => (beam.currentTime = 4_000 + index * 3_500))
    const timer = setInterval(() => {
      if (document.hidden) return
      for (const beam of beams) {
        beam.currentTime = Number(beam.currentTime) + STEP_MS
      }
    }, STEP_MS)
    return () => clearInterval(timer)
  }, [])

  return (
    <div
      ref={box}
      aria-hidden
      className="panel-light pointer-events-none absolute inset-x-0 top-0 -z-1 h-58 overflow-hidden rounded-t-[23px] motion-reduce:hidden phone:hidden"
    >
      <i />
      <i />
      <i />
      <i />
    </div>
  )
}
