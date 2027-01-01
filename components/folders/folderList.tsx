import { cardGrid, useCardWidth } from "@/components/emails/useCardWidth"
import type { Folder, PlaceId, Step, TagColor } from "@/lib/folders"

import { FolderCard, type FolderWish } from "./folderCard"
import { foldersCopy } from "./foldersCopy"
import { useFolderLife } from "./useFolderLife"
import { useFolderMails } from "./useFolderMails"

/** The folders of a place, in the columns of the emails. */
export function FolderList({
  folders,
  pathOf,
  isChosen,
  held,
  over,
  onWish,
  onPaint,
}: {
  folders: Folder[]
  /** For a search: where each lies */
  pathOf?: (folder: Folder) => Step[]
  isChosen: (id: string) => boolean
  /** The ids of what is in the hand, while something is */
  held?: Set<string>
  /** Would take it */
  over?: PlaceId
  onWish: (wish: FolderWish, folder: Folder) => void
  onPaint: (folder: Folder, color: TagColor | null) => void
}) {
  // While something is dragged, only the one that would take it opens.
  const { list, life } = useFolderLife(!!held)
  useCardWidth(true, list)
  const mails = useFolderMails(list, folders)
  return (
    <ul
      ref={list}
      {...life}
      aria-label={foldersCopy.folders}
      className={`mt-3 mb-5 gap-y-5! ${cardGrid}`}
    >
      {folders.map((folder) => (
        <FolderCard
          key={folder.id}
          folder={folder}
          path={pathOf?.(folder)}
          mail={mails.get(folder.id)}
          chosen={isChosen(folder.id)}
          held={!!held?.has(folder.id)}
          over={over === folder.id}
          onWish={onWish}
          onPaint={onPaint}
        />
      ))}
    </ul>
  )
}
