import type { ApiError } from "../apiResult"
import { type DesignCalls, same, type Saved, type Work } from "../designs"

/**
 * Saves when somebody asks for it, one call at a time. Until the server has the work, it
 * is also kept somewhere else, so that nothing is ever lost.
 */

/** `new` has nothing to save yet. */
export type SaveState = "new" | "saved" | "saving" | "failed"

export type SaveProblem = {
  error: ApiError
  /** Somebody else has saved, or deleted it. Trying again would never help. */
  needs?: "answer"
}

/** What is kept until the server has it. */
export type Unsaved = Work & {
  saved?: Saved
  sent?: Sent
}

/** Sent, but no answer came: the server may have it already. */
type Sent = Work & {
  /** Chosen for a new one */
  id?: string
}

export function startSaving({
  start,
  saved,
  sent,
  folderId,
  calls,
  keep,
  tell,
}: {
  /** What needs no saving: as it is on the server, or new. Without it, all does. */
  start?: Work
  saved?: Saved
  sent?: Sent
  /** Where a new one goes, and also what is saved as a new one */
  folderId?: string | null
  calls: DesignCalls
  /** Nothing when the server has it all. */
  keep: (unsaved: Unsaved | undefined) => void
  tell: (state: SaveState, more: { saved?: Saved; problem?: SaveProblem }) => void
}) {
  let last = start
  let wanted: Work | undefined
  let running: Promise<void> | undefined
  let problem: SaveProblem | undefined

  const isLast = ({ name, email }: Work) => name === last?.name && email === last.email
  const say = (state: SaveState) => tell(state, { saved, problem })
  const keepWanted = () => keep(wanted && { ...wanted, saved, sent })

  function now() {
    if (!wanted || problem?.needs) return running
    running ??= send().finally(() => {
      running = undefined
      // Asked for meanwhile
      if (wanted && !problem) return now()
    })
    return running
  }

  async function send(): Promise<void> {
    say("saving")
    const again = !!sent
    // Exactly the same again. A newer one would look like somebody else's change.
    const work = sent ?? { ...wanted!, id: saved ? undefined : crypto.randomUUID() }
    sent = work
    // Before the call, as the page may be closed in the middle of it.
    keepWanted()
    const answer = saved
      ? await calls.save(saved, work)
      : await calls.create(work.id!, work, folderId)
    if (answer.ok) {
      arrived(work, { ...saved, ...answer.data } as Saved)
      return finish()
    }
    const { status, errors } = answer.error
    if (status && status < 500) sent = undefined
    // It did arrive, and somebody has changed or deleted it since: theirs stays.
    if (again && errors?.id === "TAKEN") return send()
    fail(answer.error)
  }

  function arrived({ name, email }: Work, { id, revision }: Saved) {
    saved = { id, revision }
    last = { name, email }
    sent = undefined
    // Work that was kept meanwhile is the same, but no longer the same object.
    if (same(wanted, last)) wanted = undefined
  }

  function finish() {
    problem = undefined
    keepWanted()
    say(wanted ? "saving" : "saved")
  }

  function fail(error: ApiError) {
    const gone = error.status === 404 && !!saved
    problem = {
      error,
      needs: gone || error.code === "DESIGN_CHANGED" ? "answer" : undefined,
    }
    keepWanted()
    say("failed")
  }

  return {
    save(work: Work) {
      wanted = work
      const isThere = isLast(work) && !running && !sent
      if (isThere) wanted = undefined
      keepWanted()
      if (!problem?.needs) problem = undefined
      if (isThere) say(problem ? "failed" : saved ? "saved" : "new")
      return now()
    },
    /** Next to what somebody else has changed or deleted. */
    saveAsNew(work: Work) {
      saved = sent = problem = undefined
      wanted = work
      return now()
    },
    /** What is unsaved is not wanted any more. */
    drop() {
      wanted = undefined
      keep(undefined)
    },
  }
}

export type Saving = ReturnType<typeof startSaving>
