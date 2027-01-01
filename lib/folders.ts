import type { ApiPath } from "./callApi"
import type { Design } from "./designs"
import type { Email } from "./email/model"
import type { Page } from "./people"

/** Folders for the saved emails, as the API gives them: see notes/folders-api.md. */

export const tagColors = [
  "red",
  "orange",
  "yellow",
  "green",
  "blue",
  "purple",
  "pink",
  "gray",
] as const

export type TagColor = (typeof tagColors)[number]

export type Tag = { id: string; name: string; color: TagColor }

/** With how many folders have it */
export type CountedTag = Tag & { folders: number }

/** One on the way from the top down to a place */
export type Step = { id: string; name: string }

/** Nothing for the top */
export type PlaceId = string | null

export type FolderInTree = Step & { parentId: PlaceId }

/** With how many emails and folders are directly in it */
export type Folder = FolderInTree & {
  /** One of those of the tags. Without one, it has the normal look. */
  color: TagColor | null
  tags: Tag[]
  holds: Inside
}

/** The last changed email that is directly in a folder */
export type Preview = {
  folderId: string
  email: { id: string; name: string; content: Email } | null
}

/** What is in one folder or at the top, or what a search has found everywhere. */
export type Place = {
  /** The open one. None at the top, and none for a search. */
  folder: Folder | null
  path: Step[]
  folders: Folder[]
  moreFolders: boolean
  emails: Page<Design>
  /** For a search: where the hits lie, by the id of the folder they are in */
  paths: Record<string, Step[]>
}

export type Items = { emailIds: string[]; folderIds: string[] }

/** What is in folders: all the way down, if nothing else is said */
export type Inside = { emails: number; folders: number }

export type Deletion = { id: string; name: string; items: number; inside: Inside }

export const longestTag = 30
export const mostTags = 5
/** Asked for at once */
export const mostPreviews = 12
/** In one move or deletion */
export const mostItems = 200

export const foldersPath: ApiPath = "/api/folders"
export const folderPath = (id: string): ApiPath => `${foldersPath}/${id}`
export const previewsPath = (ids: string[]): ApiPath =>
  `${foldersPath}/previews?ids=${ids.join(",")}`
export const folderColorPath = (id: string): ApiPath => `${folderPath(id)}/color`
export const folderTagsPath = (id: string): ApiPath => `${folderPath(id)}/tags`
export const tagsPath: ApiPath = "/api/tags"
export const tagPath = (id: string): ApiPath => `${tagsPath}/${id}`
export const itemsPath = (what: "move" | "count" | "delete"): ApiPath =>
  `/api/items/${what}`
export const undoPath = (deletion: string): ApiPath => `/api/deletions/${deletion}/undo`

export function placePath(
  { folder, search, page }: { folder: PlaceId; search: string; page: number },
  size: number
): ApiPath {
  const query = new URLSearchParams({ page: String(page), size: String(size) })
  if (search) query.set("search", search)
  else if (folder) query.set("folderId", folder)
  return `/api/places?${query}`
}
