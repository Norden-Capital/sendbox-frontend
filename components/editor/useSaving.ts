import { useEffect, useMemo, useRef, useState } from "react"

import { api } from "@/components/app/api"
import { useFrame } from "@/components/app/frameContext"
import { sayProblem } from "@/components/app/messages"
import { designCalls, type Saved, type Work } from "@/lib/designs"
import { keepDraft } from "@/lib/editor/drafts"
import {
  type SaveProblem,
  type SaveState,
  type Saving,
  startSaving,
} from "@/lib/editor/saving"

import { editorCopy } from "./editorCopy"
import { editorPage } from "./editorPages"
import type { Opened } from "./openDesign"
import { addOpenWork } from "./openWork"

type State = { state: SaveState; saved?: Saved; problem?: SaveProblem }

/** Saves the work by itself while it is on the screen, and says how that goes. */
export function useSaving(opened: Opened, work: Work) {
  const { id: person } = useFrame().me
  const saving = useRef<Saving>(undefined)
  const [now, setNow] = useState<State>(() => ({
    state: opened.saved ? "saved" : "new",
    saved: opened.saved,
  }))

  useEffect(() => {
    const { work: start, saved, draft, module, folderId } = opened
    const own = keepDraft(person, { key: draft?.key, module, folderId })
    let problem: SaveProblem | undefined
    const it = startSaving({
      start: draft ? undefined : start,
      saved,
      sent: draft?.unsaved.sent,
      folderId,
      calls: designCalls(api),
      keep: own.keep,
      tell(state, more) {
        problem = more.problem
        setNow({ state, ...more })
      },
    })
    saving.current = it
    if (draft) {
      it.change(start)
      void it.now()
    }
    const done = addOpenWork(it.now)

    const save = () => void it.now()
    const hide = () => {
      own.writeNow()
      if (document.visibilityState === "hidden") save()
    }
    const close = (event: BeforeUnloadEvent) => {
      own.writeNow()
      save()
      // Signed out: it is kept here, and they come back to it.
      if (it.isUnsaved() && problem?.error.status !== 401) event.preventDefault()
    }
    window.addEventListener("online", save)
    window.addEventListener("beforeunload", close)
    window.addEventListener("pagehide", own.writeNow)
    document.addEventListener("visibilitychange", hide)
    return () => {
      window.removeEventListener("online", save)
      window.removeEventListener("beforeunload", close)
      window.removeEventListener("pagehide", own.writeNow)
      document.removeEventListener("visibilitychange", hide)
      void Promise.resolve(it.leave()).then(() => {
        done()
        own.close()
        if (it.isUnsaved()) sayProblem(editorCopy.save.leftUnsaved)
      })
    }
  }, [opened, person])

  const { name, email } = work
  useEffect(() => saving.current?.change({ name, email }), [name, email])

  const id = now.saved?.id
  useEffect(() => {
    if (id && location.pathname !== editorPage(id)) {
      history.replaceState(null, "", editorPage(id))
    }
  }, [id])

  const error = now.problem?.error
  useEffect(() => {
    if (error?.status === 413) sayProblem(editorCopy.save.tooBig)
    else if (error?.status === 400) sayProblem(editorCopy.save.refused)
  }, [error])

  const actions = useMemo(
    () => ({
      saveNow: () => void saving.current?.now(),
      saveAsNew: (work: Work) => void saving.current?.saveAsNew(work),
      drop: () => saving.current?.drop(),
    }),
    []
  )
  return { ...now, ...actions }
}
