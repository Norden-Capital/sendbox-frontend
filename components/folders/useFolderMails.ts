import { useEffect, useState } from "react"

import { api } from "@/components/app/api"
import { type Folder, mostPreviews, type Preview, previewsPath } from "@/lib/folders"

export type FolderMail = NonNullable<Preview["email"]>

/** In px from the screen */
const near = 300
/** So that all that come into sight together are asked for together */
const waitMs = 60
/** What was seen stays, so that it is there at once on the way back. */
const mostKept = 120

/**
 * The email that looks out of each folder, by the folder's id: asked for once the
 * folder is near the screen, and again when the folders are.
 */
export function useFolderMails(
  list: React.RefObject<HTMLUListElement | null>,
  folders: Folder[]
) {
  const [mails, setMails] = useState<ReadonlyMap<string, FolderMail>>(new Map())

  useEffect(() => {
    const filled = new Set(
      folders.filter(({ holds }) => holds.emails).map(({ id }) => id)
    )
    if (!list.current || !filled.size) return
    const stop = new AbortController()
    const wanted = new Set<string>()
    let timer: ReturnType<typeof setTimeout> | undefined

    async function ask() {
      timer = undefined
      const all = [...wanted]
      wanted.clear()
      for (let i = 0; i < all.length; i += mostPreviews) {
        const ids = all.slice(i, i + mostPreviews)
        const answer = await api.get<Preview[]>(previewsPath(ids), stop.signal)
        if (stop.signal.aborted) return
        // Without it, the paper stays white. That is no reason for a message.
        if (answer.ok) setMails((old) => withNew(old, answer.data, filled))
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue
          observer.unobserve(target)
          wanted.add((target as HTMLElement).dataset.item!)
        }
        if (wanted.size) timer ??= setTimeout(() => void ask(), waitMs)
      },
      { root: list.current.closest("main"), rootMargin: `${near}px` }
    )
    for (const folder of list.current.querySelectorAll<HTMLElement>("[data-item]")) {
      if (filled.has(folder.dataset.item!)) observer.observe(folder)
    }
    return () => {
      stop.abort()
      clearTimeout(timer)
      observer.disconnect()
    }
  }, [list, folders])

  return mails
}

function withNew(
  old: ReadonlyMap<string, FolderMail>,
  previews: Preview[],
  here: Set<string>
) {
  const mails = new Map(
    old.size > mostKept ? [...old].filter(([id]) => here.has(id)) : old
  )
  for (const { folderId, email } of previews) {
    // The same one again stays the same, so that nothing is drawn again.
    const isSame = JSON.stringify(mails.get(folderId)) === JSON.stringify(email)
    if (!email) mails.delete(folderId)
    else if (!isSame) mails.set(folderId, email)
  }
  return mails
}
