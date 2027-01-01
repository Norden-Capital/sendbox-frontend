import { api } from "@/components/app/api"
import { editorCopy } from "@/components/editor/editorCopy"
import { type Beginning, idInAddress } from "@/components/emails/emailsPages"
import type { ApiError } from "@/lib/apiResult"
import { type Design, designPath, type Saved, same, type Work } from "@/lib/designs"
import { type Draft, findDrafts, throwAway } from "@/lib/editor/drafts"
import { emailVersion } from "@/lib/email/model"
import { readyMade, readyMadeAsEmail } from "@/lib/email/modules/readyMade"

export type Opened = {
  work: Work
  /** Where it is saved. Nothing for a new one. */
  saved?: Saved
  /** It wasn't saved the last time, and is as it was left. */
  draft?: Draft
  /** What else was left behind of it, the newest first */
  others?: Draft[]
  /** The ready-made one it began with */
  module?: string
  /** Where it is, or where a new one will be */
  folderId?: string | null
}

/** A new email: empty, or from a ready-made one. A section is the first one in it. */
export function beginEmail({ module, folder }: Beginning): Opened {
  const ready = readyMade.find(({ id }) => id === module)
  return {
    work: {
      name: ready?.name ?? editorCopy.untitled,
      email: ready
        ? structuredClone(readyMadeAsEmail(ready))
        : { version: emailVersion, background: "#f4f3f1", stripes: [] },
    },
    module: ready?.id,
    folderId: folder,
  }
}

/**
 * What the address asks for: a saved email, or what was left behind of a new one. Without
 * that, there is nothing to open. What was left behind comes first, unless somebody has
 * saved the email since.
 *
 * @param show the draft that somebody wants to see
 */
export async function openEmail(
  person: string,
  { module, folder }: Beginning,
  show?: string
): Promise<Opened | ApiError | undefined> {
  const id = idInAddress()
  const [drafts, found] = await Promise.all([
    findDrafts(person, id, id ? undefined : module),
    id ? api.get<Design>(designPath(id)) : undefined,
  ])
  const there = found?.ok ? found.data : undefined
  const isThere = (work?: Work) =>
    !!there && work?.name === there.name && same(work.email, there.content)
  const left = drafts.filter(({ key, unsaved }) => {
    // It did arrive, but the answer was lost.
    if (isThere(unsaved)) throwAway(key)
    return !isThere(unsaved)
  })
  const isOld = ({ unsaved: { saved, sent } }: Draft) =>
    !!there && !!saved && saved.revision < there.revision && !isThere(sent)

  const draft =
    left.find(({ key }) => key === show) ?? left.slice(0, 1).find((it) => !isOld(it))
  if (draft) {
    const { name, email, saved } = draft.unsaved
    return {
      work: { name, email },
      saved,
      draft,
      others: left.filter((each) => each !== draft),
      module: draft.module,
      folderId: there ? there.folderId : (folder ?? draft.folderId),
    }
  }
  if (!found) return undefined
  if (!found.ok) return found.error
  const { name, content, revision, folderId } = found.data
  return {
    work: { name, email: content },
    saved: { id: found.data.id, revision },
    others: left,
    folderId,
  }
}
