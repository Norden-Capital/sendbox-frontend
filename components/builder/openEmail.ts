import { api } from "@/components/app/api"
import type { ApiError } from "@/lib/apiResult"
import { type Design, designPath, type Saved, type Work } from "@/lib/designs"
import { type Draft, findDraft } from "@/lib/editor/drafts"

import { idInAddress } from "./builderPages"

export type Opened = {
  work: Work
  /** Where it is saved. Nothing for a new one. */
  saved?: Saved
  /** It couldn't be saved the last time, and is as it was left. */
  draft?: Draft
  /** Where it is. Of a new one, the address says it. */
  folderId?: string | null
}

/** What the builder keeps in this browser, apart from the old editor's. */
export const draftsOf = (person: string) => `builder:${person}`

/** The saved email that the address asks for. For a new one only what was left behind. */
export async function openEmail(
  person: string
): Promise<Opened | ApiError | undefined> {
  const id = idInAddress()
  const draft = await findDraft(draftsOf(person), id)
  if (draft) {
    const { name, email, saved } = draft.unsaved
    return { work: { name, email }, saved, draft, folderId: draft.folderId }
  }
  if (!id) return undefined
  const found = await api.get<Design>(designPath(id))
  if (!found.ok) return found.error
  const { name, content, revision, folderId } = found.data
  return { work: { name, email: content }, saved: { id, revision }, folderId }
}
