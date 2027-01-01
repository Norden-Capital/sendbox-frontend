"use client"

import { CloseIcon, FolderOpenIcon, TrashIcon } from "@/components/icons/iconsax"

import { foldersCopy } from "./foldersCopy"

const copy = foldersCopy.chosen
const button =
  "inline-flex h-9 cursor-pointer items-center gap-1.75 rounded-[10px] px-3 text-ink outline-offset-[-2px] outline-ring hover:bg-hover focus-visible:outline-2 [&_svg]:size-4.75 [&_svg]:text-icon"

/** What can be done with everything that is chosen, at the bottom of the page. */
export function ChosenBar({
  count,
  onMove,
  onDelete,
  onDone,
}: {
  count: number
  onMove: () => void
  onDelete: () => void
  onDone: () => void
}) {
  return (
    <div
      role="toolbar"
      aria-label={copy.label}
      className="popup sticky bottom-(--edge) z-20 mx-auto mt-auto flex w-max items-center gap-0.5 p-1.25"
    >
      <p role="status" className="px-3 text-ink">
        {copy.count(count)}
      </p>
      <button type="button" onClick={onMove} className={button}>
        <FolderOpenIcon />
        {foldersCopy.move}
      </button>
      <button type="button" onClick={onDelete} className={button}>
        <TrashIcon />
        {foldersCopy.delete}
      </button>
      <button
        type="button"
        aria-label={copy.done}
        title={copy.done}
        onClick={onDone}
        className={`${button} w-9 justify-center px-0`}
      >
        <CloseIcon />
      </button>
    </div>
  )
}
