import { api } from "@/components/app/api"
import { sayDone, sayProblem } from "@/components/app/messages"
import {
  type Deletion,
  type Folder,
  folderColorPath,
  itemsPath,
  type Place,
  type PlaceId,
  type Step,
  type TagColor,
  undoPath,
} from "@/lib/folders"

import { foldersCopy } from "./foldersCopy"
import { idsOf, type Item, nameOfAll, placeProblem, topFor, without } from "./items"

/**
 * Moves, deletes and colors, and undoes all of that. What is moved goes at once on the screen, and
 * comes back if the server says no.
 */
export function useItemActions({
  place,
  isSearch,
  change,
  reload,
}: {
  /** All that is in it, also what can't be seen now */
  place: Place | undefined
  isSearch: boolean
  change: (next: (place: Place) => Place) => void
  reload: () => void
}) {
  /** Somebody may have opened another folder before the answer. */
  const ifStillHere = (next: (now: Place) => Place) => {
    const here = place?.folder?.id
    change((now) => (now.folder?.id === here ? next(now) : now))
  }

  async function send(items: Item[], to: PlaceId) {
    const sent = await api.post(itemsPath("move"), { ...idsOf(items), to })
    if (!sent.ok) sayProblem(placeProblem(sent.error))
    return sent.ok
  }

  /** @param to the way to the folder, from the top down */
  async function move(items: Item[], to: Step[]) {
    if (!place || !items.length) return
    const target = to.at(-1)
    ifStillHere((now) =>
      isSearch ? moved(now, items, to) : into(without(now, items), items, target?.id)
    )
    const isMoved = await send(items, target?.id ?? null)
    if (!isMoved) ifStillHere(() => place)
    reload()
    if (!isMoved) return
    sayDone(foldersCopy.moving.done(target?.name ?? topFor(items)), {
      name: foldersCopy.moving.undo,
      onClick: () => void moveBack(items),
    })
  }

  /** Each to where it was: a search finds things in many places. */
  async function moveBack(items: Item[]) {
    for (const from of new Set(items.map(({ parentId }) => parentId))) {
      const own = items.filter(({ parentId }) => parentId === from)
      if (!(await send(own, from))) return reload()
    }
    reload()
    sayDone(foldersCopy.moving.undone)
  }

  async function remove(items: Item[]) {
    const removed = await api.post<Deletion>(itemsPath("delete"), idsOf(items))
    if (!removed.ok) {
      sayProblem(placeProblem(removed.error))
      reload()
      return false
    }
    ifStillHere((now) => without(now, items))
    reload()
    const { id } = removed.data
    sayDone(foldersCopy.deleting.done(nameOfAll(items)), {
      name: foldersCopy.moving.undo,
      onClick: () => void bringBack(id),
    })
    return true
  }

  async function bringBack(deletion: string) {
    const back = await api.post(undoPath(deletion))
    if (back.ok) sayDone(foldersCopy.moving.undone)
    else sayProblem(placeProblem(back.error))
    reload()
  }

  /** At once on the screen, like moving. */
  async function paint({ id, color: before }: Folder, color: TagColor | null) {
    if ((before ?? null) === color) return
    if (!(await sendColor(id, before, color))) return
    sayDone(foldersCopy.coloring.done, {
      name: foldersCopy.moving.undo,
      onClick: () =>
        void sendColor(id, color, before).then(
          (isBack) => isBack && sayDone(foldersCopy.coloring.undone)
        ),
    })
  }

  async function sendColor(
    id: string,
    before: TagColor | null,
    color: TagColor | null
  ) {
    const show = (color: TagColor | null) =>
      change((now) => ({
        ...now,
        folders: now.folders.map((folder) =>
          folder.id === id ? { ...folder, color } : folder
        ),
      }))
    show(color)
    const sent = await api.put(folderColorPath(id), { color })
    if (sent.ok) return true
    show(before)
    sayProblem(placeProblem(sent.error))
    reload()
    return false
  }

  return { move, remove, paint }
}

/** A folder on this page says at once that it has more in it. */
function into(place: Place, items: Item[], id?: string): Place {
  const emails = items.filter(({ kind }) => kind === "email").length
  return {
    ...place,
    folders: place.folders.map((folder) => {
      if (folder.id !== id) return folder
      const { holds } = folder
      return {
        ...folder,
        holds: {
          emails: holds.emails + emails,
          folders: holds.folders + items.length - emails,
        },
      }
    }),
  }
}

/** The hits stay, and lie somewhere else. */
function moved(place: Place, items: Item[], to: Step[]): Place {
  const ids = new Set(items.map(({ id }) => id))
  const id = to.at(-1)?.id ?? null
  return {
    ...place,
    folders: place.folders.map((folder) =>
      ids.has(folder.id) ? { ...folder, parentId: id } : folder
    ),
    emails: {
      ...place.emails,
      items: place.emails.items.map((email) =>
        ids.has(email.id) ? { ...email, folderId: id } : email
      ),
    },
    paths: id ? { ...place.paths, [id]: to } : place.paths,
  }
}
