"use client"

import { CardMenu, CardMenuLine } from "@/components/folders/cardMenu"
import { foldersCopy } from "@/components/folders/foldersCopy"
import { CopyIcon, EyeIcon, FolderOpenIcon, TrashIcon } from "@/components/icons/iconsax"

import { emailsCopy } from "./emailsCopy"

const copy = emailsCopy.saved

/** The three dots of a saved email. */
export function EmailOptions({
  name,
  onPreview,
  onCopy,
  onMove,
  onDelete,
}: {
  name: string
  onPreview: () => void
  onCopy: () => void
  onMove: () => void
  onDelete: () => void
}) {
  return (
    <CardMenu label={copy.options(name)}>
      <CardMenuLine Icon={EyeIcon} onClick={onPreview}>
        {copy.preview}
      </CardMenuLine>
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
