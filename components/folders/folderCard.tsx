"use client"

import { memo } from "react"

import { QueryLink } from "@/components/app/queryLink"
import { cardLink } from "@/components/emails/emailCard"
import {
  Edit2Icon,
  FolderOpenIcon,
  TagIcon,
  TrashIcon,
} from "@/components/icons/iconsax"
import type { Folder, Step, TagColor } from "@/lib/folders"
import { cn } from "@/lib/utils"

import { CardMenu, CardMenuLine } from "./cardMenu"
import { ColorChoice } from "./colorChoice"
import { FolderDrawing } from "./folderDrawing"
import { foldersCopy as copy } from "./foldersCopy"
import { ItemBox } from "./itemBox"
import { Lies } from "./lies"
import { openFolder } from "./placeQuery"
import { TagLine } from "./tagLine"
import type { FolderMail } from "./useFolderMails"
import { dropOf } from "./useItemDrag"

export type FolderWish = "rename" | "move" | "tags" | "delete"

/** What is dragged can be let go over it. */
export const FolderCard = memo(function FolderCard({
  folder,
  path,
  mail,
  chosen,
  held,
  over,
  onWish,
  onPaint,
}: {
  folder: Folder
  /** For a hit of a search: where it lies */
  path?: Step[]
  /** Looks out of it */
  mail?: FolderMail
  chosen: boolean
  /** In the hand now */
  held: boolean
  /** Would take what is in the hand */
  over: boolean
  onWish: (wish: FolderWish, folder: Folder) => void
  onPaint: (folder: Folder, color: TagColor | null) => void
}) {
  const { id, name, color, tags, holds } = folder
  return (
    <li
      data-item={id}
      data-color={color ?? undefined}
      data-chosen={chosen || undefined}
      data-takes={over || undefined}
      {...dropOf(id)}
      className={cn(
        "folder group/card flex items-start pt-[33%] pr-1.5 pl-[8.8%] outline-offset-2 outline-ring select-none has-[.cardLink:focus-visible]:outline-2",
        held && "opacity-40"
      )}
    >
      <FolderDrawing id={id} emails={holds.emails} email={mail} />
      <ItemBox
        onFolder
        name={name}
        chosen={chosen}
        className="top-1.5 left-1.5 size-10"
      />
      <div className="min-w-0 flex-1 pt-1.5">
        <p className="folderName truncate">
          <QueryLink
            change={openFolder(id)}
            draggable={false}
            title={name}
            className={cardLink}
          >
            {name}
          </QueryLink>
        </p>
        <div className="folderHolds *:text-inherit">
          {path ? (
            <Lies path={path} />
          ) : (
            <p className="truncate">{copy.holds(holds)}</p>
          )}
        </div>
        {tags.length > 0 && <TagLine tags={tags} />}
      </div>
      <CardMenu plain label={copy.options(name)}>
        <CardMenuLine Icon={Edit2Icon} onClick={() => onWish("rename", folder)}>
          {copy.rename}
        </CardMenuLine>
        <CardMenuLine Icon={FolderOpenIcon} onClick={() => onWish("move", folder)}>
          {copy.move}
        </CardMenuLine>
        <CardMenuLine Icon={TagIcon} onClick={() => onWish("tags", folder)}>
          {copy.tags}
        </CardMenuLine>
        <ColorChoice
          color={color ?? null}
          onPaint={(color) => onPaint(folder, color)}
        />
        <CardMenuLine Icon={TrashIcon} onClick={() => onWish("delete", folder)}>
          {copy.delete}
        </CardMenuLine>
      </CardMenu>
    </li>
  )
})
