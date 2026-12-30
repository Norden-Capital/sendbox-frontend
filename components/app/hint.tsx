"use client"

import type { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

import { useFrame } from "./frameContext"

type HintProps = Omit<TooltipPrimitive.Trigger.Props, "render"> & {
  text: string
  side?: "top" | "right" | "bottom" | "left"
  /** While something else is open there. */
  off?: boolean
  /** What it belongs to. Without words of its own, it needs an aria-label too. */
  render: React.ReactElement
}

/**
 * shadcn's tooltip, drawn inside the frame, where our colors and letters are.
 * Works on every signed-in page: <Hint text="Copy" render={<button />}>…</Hint>
 */
export function Hint({ text, side, off, ...trigger }: HintProps) {
  const { popups } = useFrame()
  return (
    <Tooltip disabled={off}>
      <TooltipTrigger {...trigger} />
      <TooltipContent side={side} sideOffset={6} container={popups}>
        {text}
      </TooltipContent>
    </Tooltip>
  )
}
