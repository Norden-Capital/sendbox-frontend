import { useCallback, useEffect, useRef, useState } from "react"

import { api } from "@/components/app/api"
import { useFrame } from "@/components/app/frameContext"
import { problemSolved, sayProblem } from "@/components/app/messages"
import { problemText } from "@/components/app/problems"
import { editorCopy } from "@/components/editor/editorCopy"
import { addOpenWork } from "@/components/editor/openWork"
import { savedEmail } from "@/components/emails/emailsPages"
import { changeAddress } from "@/components/emails/wayBack"
import { designCalls, type Saved, type Work } from "@/lib/designs"
import { keepDraft } from "@/lib/editor/drafts"
import {
  type SaveProblem,
  type SaveState,
  type Saving,
  startSaving,
  type Unsaved,
} from "@/lib/editor/saving"
import { useLatest } from "@/lib/useLatest"

import { builderCopy } from "./builderCopy"
import type { Opened } from "./openEmail"

type State = {
  state: SaveState
  saved?: Saved
  problem?: SaveProblem
  /** What the server has */
  there?: Work
}

/** What the button says. `saved`: nothing is left to save. */
export type SaveStep = "save" | "saving" | "saved" | "failed"

const calls = designCalls(api)

const stateOf = (opened?: Opened): State => ({
  state: opened && !opened.saved ? "new" : "saved",
  saved: opened?.saved,
  there: opened?.saved && !opened.draft ? opened.work : undefined,
})

const isSame = (work: Work, other?: Work) =>
  work.email === other?.email && work.name === other.name

/**
 * Saves the work when somebody asks for it, and keeps it in this browser until then.
 * Until there is any, nothing is left to save.
 */
export function useSave(opened: Opened | undefined, work: Work | undefined) {
  const { id: person } = useFrame().me
  const saving = useRef<Saving>(undefined)
  const asked = useRef<Work>(undefined)
  const [start, setStart] = useState(() => stateOf(opened))
  const [now, setNow] = useState(start)
  const [from, setFrom] = useState(opened)
  if (from !== opened) {
    setFrom(opened)
    const next = stateOf(opened)
    setStart(next)
    setNow(next)
  }

  /** The one value that everything follows */
  const unsaved = !!work && !isSame(work, now.there)
  const isTouched = !!work && !isSame(work, opened?.work)
  /** Something that somebody would miss. A new email that nobody touched isn't. */
  const wouldBeLost =
    unsaved &&
    (!!opened?.draft || isTouched || now.state === "saving" || now.state === "failed")
  const step: SaveStep =
    now.state === "saving"
      ? "saving"
      : !unsaved
        ? "saved"
        : now.state === "failed"
          ? "failed"
          : "save"

  /** What this browser keeps of it, for a crash or a closed window */
  const draft = useRef<ReturnType<typeof keepDraft>>(undefined)
  /** Sent without an answer: it goes into the draft too. */
  const sent = useRef<Unsaved["sent"]>(undefined)

  /** Until the server has it: the other pages wait for it, or know that it is kept. */
  const running = useRef<Promise<void>>(undefined)
  const settle = useRef<() => void>(undefined)

  useEffect(() => {
    if (!opened) return
    const { work: first, saved, draft: left, module, folderId } = opened
    const own = keepDraft(person, {
      key: left?.key,
      at: left?.at,
      module,
      folderId,
    })
    draft.current = own
    sent.current = left?.unsaved.sent
    saving.current = startSaving({
      start: saved && !left ? first : undefined,
      saved,
      sent: sent.current,
      folderId,
      calls: {
        ...calls,
        async create(...what) {
          const made = await calls.create(...what)
          // The server has put it at the top.
          if (made.ok && folderId && !made.data.folderId) {
            sayProblem(builderCopy.folderGone)
          }
          return made
        },
      },
      keep(unsaved) {
        sent.current = unsaved?.sent
        own.keep(unsaved)
      },
      tell(state, more) {
        if (state === "saved") settle.current?.()
        setNow((old) => ({
          state,
          ...more,
          there: state === "saved" ? asked.current : old.there,
        }))
      },
    })
    // The browser can keep a page that was left, for its back button. It doesn't count
    // as open then, or nobody would find what it has kept.
    const hide = ({ persisted }: PageTransitionEvent) =>
      persisted ? own.close() : own.writeNow()
    window.addEventListener("pagehide", hide)
    return () => {
      window.removeEventListener("pagehide", hide)
      own.close(running.current)
      void Promise.resolve(running.current).then(() => settle.current?.())
    }
  }, [opened, person])

  // With every change, and not only with what was asked to be saved. Nothing is kept of
  // what is saved, also when somebody has only gone back to it.
  useEffect(() => {
    draft.current?.keep(
      wouldBeLost && work
        ? { ...work, saved: now.saved, sent: sent.current }
        : undefined
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [work?.name, work?.email, wouldBeLost, now, opened])

  const ask = useCallback(
    (next: Work, how: (it: Saving) => Promise<void> | undefined) => {
      const it = saving.current
      if (!it) return
      asked.current = next
      if (!settle.current) {
        const remove = addOpenWork(() => running.current)
        settle.current = () => {
          remove()
          settle.current = undefined
        }
      }
      running.current = how(it)
    },
    []
  )

  const save = useLatest(() => {
    if (!work) return
    if (step === "save" || step === "failed") ask(work, (it) => it.save(work))
  })
  const saveAsNew = (next: Work) => ask(next, (it) => it.saveAsNew(next))
  const drop = () => {
    saving.current?.drop()
    settle.current?.()
  }

  const { problem } = now
  useEffect(() => {
    // These two have a dialog of their own.
    if (!problem || problem.needs || problem.error.status === 401) return
    const { error } = problem
    const words = editorCopy.save
    sayProblem(
      error.status === 413
        ? words.tooBig
        : error.status === 400
          ? words.refused
          : problemText(error)
    )
    return problemSolved
  }, [problem])

  const id = now.saved?.id
  useEffect(() => {
    if (id && location.pathname !== savedEmail(id)) changeAddress(savedEmail(id))
  }, [id])

  // Signed out: it is kept here, and they come back to it.
  const warns = useLatest(() => wouldBeLost && problem?.error.status !== 401)
  useEffect(() => {
    const close = (event: BeforeUnloadEvent) => {
      if (warns()) event.preventDefault()
    }
    window.addEventListener("beforeunload", close)
    return () => window.removeEventListener("beforeunload", close)
  }, [warns])

  return {
    step,
    unsaved,
    isTouched,
    /** Saving it has begun, and maybe ended. */
    isAsked: now !== start,
    wouldBeLost,
    problem,
    save,
    saveAsNew,
    drop,
    /** For good. Gives back how to have it again. */
    throwAway: () => draft.current!.throwAway(),
  }
}
