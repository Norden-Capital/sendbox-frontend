"use client"

import { Popover } from "@base-ui/react/popover"

import { useFrame } from "@/components/app/frameContext"
import { Hint } from "@/components/app/hint"
import { AddIcon, TopBottomGridIcon } from "@/components/icons/iconsax"
import type { Box } from "@/lib/editor/dropPlaces"

import { ColumnShapes } from "./columnShapes"
import { editorCopy } from "./editorCopy"

const copy = editorCopy.plus

/** This close to the line between two sections, the plus is there. In px. */
export const nearLine = 12

/** On the line between two sections. It opens what can come there. */
export function Plus({
  below,
  open,
  onOpen,
  onReady,
  onEmpty,
}: {
  /** The section under the line */
  below: Box
  open: boolean
  onOpen: (open: boolean) => void
  onReady: () => void
  /** With columns that are this wide beside each other */
  onEmpty: (shares: readonly number[]) => void
}) {
  const { popups } = useFrame()
  return (
    <div
      className="pointer-events-none absolute z-15 -mt-px h-0.5 bg-pick shadow-[0_0_0_1.5px_#fff]"
      style={{ left: below.left, top: below.top, width: below.width }}
    >
      <Popover.Root open={open} onOpenChange={onOpen}>
        <Hint
          text={copy.open}
          off={open}
          data-plus=""
          aria-label={copy.open}
          onPointerDown={(event) => event.stopPropagation()}
          className="pointer-events-auto absolute top-1/2 left-1/2 -m-4 grid size-8 cursor-pointer place-items-center rounded-full bg-pick text-white shadow-[0_0_0_2.5px_#fff,0_6px_16px_-4px_rgb(20_40_110/0.55)] outline-offset-4 outline-pick hover:bg-[#1d4fd0] focus-visible:outline-3 [&_svg]:size-6.75 [&_svg]:transition-[rotate] data-popup-open:[&_svg]:rotate-45 [&_svg_[opacity]]:hidden"
          render={<Popover.Trigger />}
        >
          <AddIcon />
        </Hint>
        <Popover.Portal container={popups}>
          <Popover.Positioner sideOffset={12} collisionPadding={8} className="z-50">
            <Popover.Popup
              aria-label={copy.open}
              className="flyout w-67 rounded-[18px] bg-(--dialog) p-3.5"
            >
              <button
                type="button"
                onClick={onReady}
                className="chosen flex h-10.5 w-full cursor-pointer items-center justify-center gap-2 rounded-xl text-sm/5 outline-offset-2 outline-ring hover:opacity-90 focus-visible:outline-2 [&_svg]:size-4.75"
              >
                <TopBottomGridIcon />
                {copy.ready}
              </button>
              <p className="mt-3.5 mb-2.5 text-[13px]/5 text-muted-foreground">
                {copy.empty}
              </p>
              <ColumnShapes onChoose={onEmpty} />
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </div>
  )
}
