import type { FolderInTree, PlaceId, Step } from "@/lib/folders"

/** One line of the tree that can be seen now */
export type Branch = {
  /** From the top down, the folder itself last. Empty for the top. */
  path: Step[]
  id: PlaceId
  parentId: PlaceId
  /** 1 for the top */
  level: number
  hasMore: boolean
  isOpen: boolean
}

export const byName = (one: { name: string }, other: { name: string }) =>
  one.name.localeCompare(other.name, undefined, { numeric: true, sensitivity: "base" })

/** All lines, without what is in a closed folder. */
export function branchesOf(
  folders: FolderInTree[],
  isOpen: (id: string) => boolean
): Branch[] {
  const inside = new Map<PlaceId, FolderInTree[]>()
  for (const folder of [...folders].sort(byName)) {
    const all = inside.get(folder.parentId)
    if (all) all.push(folder)
    else inside.set(folder.parentId, [folder])
  }
  const lines: Branch[] = []
  function add(id: PlaceId, parentId: PlaceId, path: Step[]) {
    const own = inside.get(id) ?? []
    const open = id === null || (own.length > 0 && isOpen(id))
    lines.push({
      id,
      parentId,
      path,
      level: path.length + 1,
      hasMore: own.length > 0,
      isOpen: open,
    })
    if (!open) return
    for (const { id: next, name } of own) add(next, id, [...path, { id: next, name }])
  }
  add(null, null, [])
  return lines
}

/** All folders around this one, and the folder itself */
export function around(folders: FolderInTree[], id: PlaceId) {
  const parents = new Map(folders.map((folder) => [folder.id, folder.parentId]))
  const found = new Set<string>()
  for (let at = id; at && !found.has(at); at = parents.get(at) ?? null) found.add(at)
  return found
}
