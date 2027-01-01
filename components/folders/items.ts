import { problemText } from "@/components/app/problems"
import type { ApiError } from "@/lib/apiResult"
import type { Design } from "@/lib/designs"
import type { Folder, Items, Place, PlaceId, Step } from "@/lib/folders"

import { foldersCopy } from "./foldersCopy"
import { uncategorized } from "./placeQuery"

/** The way to an email that is in no folder */
export const looseWay: Step[] = [{ id: uncategorized, name: foldersCopy.uncategorized }]

/** An email or a folder: all that moving and deleting needs to know of it. */
export type Item = {
  kind: "email" | "folder"
  id: string
  name: string
  /** Where it is */
  parentId: PlaceId
}

export const emailItem = ({ id, name, folderId }: Design): Item => ({
  kind: "email",
  id,
  name,
  parentId: folderId ?? null,
})

export const folderItem = ({ id, name, parentId }: Folder): Item => ({
  kind: "folder",
  id,
  name,
  parentId,
})

/** In the order of the page: at the top, the emails come first. */
export const itemsOf = ({ folders, emails }: Place, isTop: boolean) => {
  const both = [folders.map(folderItem), emails.items.map(emailItem)]
  return (isTop ? both.reverse() : both).flat()
}

export const idsOf = (items: Item[]): Items => ({
  emailIds: items.filter(({ kind }) => kind === "email").map(({ id }) => id),
  folderIds: items.filter(({ kind }) => kind === "folder").map(({ id }) => id),
})

/** What the top is called for them: an email doesn't lie there, but in no folder. */
export const topFor = (items: Item[]) =>
  items.every(({ kind }) => kind === "email")
    ? foldersCopy.uncategorized
    : foldersCopy.top

export const nameOfAll = (items: Item[]) =>
  foldersCopy.several(items[0].name, items.length)

/** The page without them, until the server says how it is now. */
export function without(place: Place, items: Item[]): Place {
  const gone = new Set(items.map(({ id }) => id))
  const left = place.emails.items.filter(({ id }) => !gone.has(id))
  return {
    ...place,
    folders: place.folders.filter(({ id }) => !gone.has(id)),
    emails: {
      ...place.emails,
      items: left,
      total: place.emails.total - (place.emails.items.length - left.length),
    },
  }
}

/** What went wrong, in our words. */
export const placeProblem = (error: ApiError) =>
  foldersCopy.problems[error.code] ?? problemText(error)

/** What is wrong with a name that was typed, or with all of it. */
export const nameProblem = (error: ApiError) =>
  foldersCopy.names[error.errors?.name ?? ""] ?? placeProblem(error)
