import type { PlaceId } from "@/lib/folders"

/**
 * What the page with the saved emails shows is in its address: a folder, a search
 * through all of them, and the page.
 */
export const placeQuery = { folder: "folder", search: "q", page: "page" } as const

/** In place of a folder's id: the emails that are in none */
export const uncategorized = "uncategorized"

/** The change of the address that opens a folder, or the top. As for useQuery.ts */
export const openFolder = (id: PlaceId) => ({
  [placeQuery.folder]: id,
  [placeQuery.search]: null,
  [placeQuery.page]: null,
})
