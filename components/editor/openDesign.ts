import { api } from "@/components/app/api"
import type { ApiError } from "@/lib/apiResult"
import { type Design, designPath, type Saved, type Work } from "@/lib/designs"
import { type Draft, findDraft } from "@/lib/editor/drafts"
import { emailVersion } from "@/lib/email/model"
import { readyMade, readyMadeAsEmail } from "@/lib/email/modules/readyMade"

import { editorCopy } from "./editorCopy"
import { idInAddress } from "./editorPages"

export type Opened = {
  work: Work
  saved?: Saved
  draft?: Draft
  /** The ready-made module it began with */
  module?: string
}

/**
 * What the address asks for: a saved email, or a new one, empty or with ?module=
 * from a ready-made module. Work that was left behind unsaved comes first.
 */
export async function openDesign(person: string): Promise<Opened | ApiError> {
  const id = idInAddress()
  const chosen = id
    ? undefined
    : (new URLSearchParams(location.search).get("module") ?? undefined)
  const draft = await findDraft(person, id, chosen)
  if (draft) {
    const { unsaved } = draft
    return { work: unsaved, saved: unsaved.saved, draft, module: draft.module }
  }
  if (!id) return { work: newWork(chosen), module: chosen }

  const found = await api.get<Design>(designPath(id))
  if (!found.ok) return found.error
  const { name, content, revision } = found.data
  return { work: { name, email: content }, saved: { id, revision } }
}

function newWork(chosen: string | undefined): Work {
  const ready = readyMade.find(({ id }) => id === chosen)
  return {
    name: ready?.name ?? editorCopy.untitled,
    email: ready
      ? structuredClone(readyMadeAsEmail(ready))
      : { version: emailVersion, background: "#f4f3f1", stripes: [] },
  }
}
