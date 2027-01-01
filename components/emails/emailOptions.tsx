"use client"

import { CardMenu, CardMenuLine } from "@/components/folders/cardMenu"
import { foldersCopy } from "@/components/folders/foldersCopy"
import { CopyIcon, FolderOpenIcon, TrashIcon } from "@/components/icons/iconsax"

import { emailsCopy } from "./emailsCopy"

const copy = emailsCopy.saved

/** The three dots of a saved email. */
export function EmailOptions({
  name,
  onCopy,
  onMove,
  onDelete,
}: {
  name: string
  onCopy: () => void
  onMove: () => void
  onDelete: () => void
}) {
  return (
    <CardMenu label={copy.options(name)}>
      <CardMenuLine Icon={CopyIcon} onClick={onCopy}>
        {copy.copy}
      </CardMenuLine>
      <CardMenuLine Icon={FolderOpenIcon} onClick={onMove}>
        {foldersCopy.move}
      </CardMenuLine>
      <CardMenuLine Icon={TrashIcon} onClick={onDelete}>
        {foldersCopy.delete}
      </CardMenuLine>
    </CardMenu>
  )
}
