"use client"

import { createPortal } from "react-dom"

import { useFrame } from "@/components/app/frameContext"
import { FolderIcon, SmsIcon } from "@/components/icons/iconsax"

import { nameOfAll } from "./items"
import { handAt, type ItemDrag } from "./useItemDrag"

/** What is in the hand, beside the pointer: small, so that the folders can be seen. */
export function DragHand({
  drag: { items, start },
  ref,
}: {
  drag: ItemDrag
  ref: React.Ref<HTMLDivElement>
}) {
  const { popups } = useFrame()
  const Sign = items[0].kind === "folder" ? FolderIcon : SmsIcon
  return (
    popups &&
    createPortal(
      <div
        ref={ref}
        aria-hidden
        className="popup pointer-events-none fixed top-0 left-0 z-50 flex h-9.5 max-w-65 items-center gap-2 pr-3.5 pl-2.75 text-ink"
        style={{ transform: handAt(start) }}
      >
        <Sign className="size-4.75 shrink-0 text-icon" />
        <span className="truncate">{nameOfAll(items)}</span>
      </div>,
      popups
    )
  )
}
