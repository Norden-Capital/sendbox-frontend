import { useId } from "react"

import { cn } from "@/lib/utils"

/**
 * Dots all over the element around it. After Magic UI's Dot Pattern, with the same
 * measures and colors (MIT License: dotPattern.license.txt). Theirs draws a circle
 * for every dot. Here the browser repeats a single one.
 */
export function DotPattern({
  width = 16,
  height = 16,
  x = 0,
  y = 0,
  cx = 1,
  cy = 1,
  cr = 1,
  className,
}: {
  /** From one dot to the next */
  width?: number
  height?: number
  /** Moves all dots together */
  x?: number
  y?: number
  /** The dot in its own small field, where it needs room for its radius */
  cx?: number
  cy?: number
  cr?: number
  className?: string
}) {
  const id = useId()
  return (
    <svg
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 -z-10 size-full fill-current text-neutral-400/80",
        // At full strength it would be too loud on dark: 50% instead of 80% there.
        "opacity-[calc(100%-0.375*var(--dark))]",
        className
      )}
    >
      <pattern
        id={id}
        x={x}
        y={y}
        width={width}
        height={height}
        patternUnits="userSpaceOnUse"
      >
        <circle cx={cx} cy={cy} r={cr} />
      </pattern>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}
