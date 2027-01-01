"use client"

import { useLayoutEffect, useRef, useState } from "react"

import { Hint } from "@/components/app/hint"
import { MenuIcon } from "@/components/icons/iconsaxLinear"
import { placeNameBar } from "@/lib/editor/barPlaces"
import type { Box } from "@/lib/editor/dropPlaces"
import { type Part, type Path } from "@/lib/editor/parts"
import { cn } from "@/lib/utils"

import { Beside, type BesideProps } from "./beside"
import { editorCopy } from "./editorCopy"
import { PartButtons } from "./partButtons"
import type { Editor } from "./useEditor"
import { viewEdge } from "./useView"

const high = 38

/**
 * A bar over the email. Beside or in something long, it stays at the upper edge of
 * what is in sight, for as long as that goes.
 */
export function Bar({
  place: { left, top },
  along,
  className,
  ...props
}: {
  place: { left: number; top: number }
  /** What it goes along with, if it has to stay in sight */
  along?: Box
} & React.ComponentProps<"div">) {
  const bar = (
    <div
      role="toolbar"
      {...props}
      onPointerDown={(event) => event.stopPropagation()}
      className={cn(
        "small-bar pointer-events-auto w-max cursor-default",
        along ? "sticky" : "absolute z-20",
        className
      )}
      style={along ? { top: viewEdge } : { left, top }}
    />
  )
  return along ? (
    <div
      className="pointer-events-none absolute z-20"
      style={{ left, top: along.top, height: Math.max(along.height, high) }}
    >
      {bar}
    </div>
  ) : (
    bar
  )
}

/** The name of the selected part, and what can be done with it. The panel has it too. */
export function NameBar({
  editor,
  part,
  path,
  box,
  view,
  textBar,
  covers,
  beside,
}: {
  editor: Editor
  part: Part
  path: Path
  box: Box
  view: Box
  textBar?: Box
  /** Whether words of another part are in a place */
  covers: (place: Box) => boolean
  beside?: BesideProps
}) {
  const own = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const name = editorCopy.nameOf(part)
  useLayoutEffect(() => {
    setWidth(own.current!.offsetWidth)
  }, [name])
  const free = beside?.free ?? 0
  const wider = { ...view, left: view.left - free, width: view.width + free }
  const place =
    !!width && placeNameBar(box, { width, height: high }, wider, textBar, covers)
  const isBeside = !!place && place.left < view.left
  const bar = (
    <Bar
      ref={own}
      aria-label={name}
      place={place || { left: 0, top: 0 }}
      along={place && place.left < box.left && !isBeside ? box : undefined}
      className={place ? undefined : "invisible"}
    >
      <span className="set-cell set-bar-name pr-2 pl-2.5 text-[13.5px]/5 whitespace-nowrap text-ink">
        {name}
      </span>
      <PartButtons editor={editor} path={path} className="size-7.5" />
    </Bar>
  )
  return beside && isBeside ? (
    <Beside {...beside} view={view}>
      {bar}
    </Beside>
  ) : (
    bar
  )
}

/** To drag a part to another place. The arrow keys move it too. */
export function Grip({
  box,
  view,
  onPointerDown,
  onStep,
}: {
  box: Box
  view: Box
  onPointerDown: (event: React.PointerEvent) => void
  onStep: (by: 1 | -1) => void
}) {
  const end = box.top + box.height
  const middle = box.top + box.height / 2
  // Of something long, in the part that is in sight
  const [first, last] = [view.top + 15, view.top + view.height - 15]
  const top = Math.min(Math.max(middle, Math.min(first, end)), Math.max(last, box.top))
  return (
    <Hint
      text={editorCopy.move}
      side="right"
      aria-label={editorCopy.move}
      onPointerDown={(event) => {
        event.stopPropagation()
        onPointerDown(event)
      }}
      onKeyDown={(event) => {
        const by = { ArrowUp: -1, ArrowDown: 1 }[event.key] as 1 | -1 | undefined
        if (!by) return
        event.preventDefault()
        onStep(by)
      }}
      className="set-grip absolute z-20 -m-3.75 grid size-7.5 cursor-grab touch-none place-items-center rounded-full bg-(--dialog) text-icon shadow-[0_0_0_1px_var(--bar-line),0_0_0_2.5px_rgb(255_255_255/0.8),0_6px_16px_-4px_rgb(0_0_0/0.5)] outline-offset-3 outline-pick focus-visible:outline-3 [&_svg]:size-4.25"
      style={{ left: Math.min(box.left + box.width, view.left + view.width - 15), top }}
      render={<button type="button" />}
    >
      <MenuIcon />
    </Hint>
  )
}
