import { useMemo, useState } from "react"

import {
  addPart,
  type Changed,
  copyPart,
  findAgain,
  followPart,
  type Movable,
  movePart,
  placeFor,
  removePart,
  sectionOf,
  stepPart,
} from "@/lib/editor/change"
import {
  goTo,
  type History,
  record,
  redo,
  replaceNow,
  startHistory,
  stateNow,
  undo,
} from "@/lib/editor/history"
import { likeTheRest } from "@/lib/editor/likeTheRest"
import { partAt, type Path, samePath } from "@/lib/editor/parts"
import type { Email } from "@/lib/email/model"

import { editorCopy, partName, type PartName } from "./editorCopy"

const { did } = editorCopy

type Now = { email: Email; selected?: Path }

type State = {
  history: History<Now, string>
  /** Somebody writes in the selected text. */
  writing: boolean
  /** Counts up when the selected part should come into view. */
  reveal: number
  /** Blocks that something is on its way to, wherever they are by now. */
  waiting: readonly Waiting[]
}

type Waiting = { key: symbol; path: Path }

type Join = Parameters<typeof record>[3]

const begin = (email: Email, at?: number): State => ({
  history: startHistory<Now, string>({ email }, did.opened, at),
  writing: false,
  reveal: 0,
  waiting: [],
})

/**
 * What is being made, what is selected in it, and everything that can happen to it.
 * `at` is when it was opened. Without it: now.
 */
export function useEditor(start: Email, root: Path, at?: number) {
  const [state, setState] = useState<State>(() => begin(start, at))

  const actions = useMemo(() => {
    const after = (
      state: State,
      name: string | ((now: Now) => string),
      change: (now: Now) => Changed | undefined,
      { join, reveal, write }: { join?: Join; reveal?: boolean; write?: boolean } = {}
    ): State => {
      const now = stateNow(state.history)
      const done = change(now)
      if (!done || done.email === now.email) return state
      const { email, path: selected } = done
      const text = selected && partAt(email, selected)?.type === "text"
      return {
        history: record(
          state.history,
          { email, selected },
          typeof name === "string" ? name : name(now),
          join
        ),
        writing: write ? !!text : state.writing && samePath(selected, now.selected),
        reveal: state.reveal + (reveal ? 1 : 0),
        waiting: follow(state.waiting, now.email, email),
      }
    }
    /** Every change has a name, which is what the list of all steps shows. */
    const step = (
      name: Parameters<typeof after>[1],
      change: Parameters<typeof after>[2],
      options?: Parameters<typeof after>[3]
    ) => setState((state) => after(state, name, change, options))
    const go = (move: (history: State["history"]) => State["history"]) =>
      setState((state) => {
        const history = move(state.history)
        const { email, selected } = stateNow(history)
        const before = stateNow(state.history)
        const stays =
          state.writing &&
          samePath(selected, before.selected) &&
          !!selected &&
          partAt(email, selected)?.type === "text"
        const waiting = follow(state.waiting, before.email, email)
        return { ...state, history, writing: stays, waiting }
      })
    /** The same for the selected part, by its kind: "Moved a button". */
    const onSelected = (
      name: (part: PartName) => string,
      change: (email: Email, selected: Path) => Changed,
      reveal = true
    ) =>
      step(
        ({ email, selected }) => name(partName(partAt(email, selected!)!)),
        ({ email, selected }) => selected && change(email, selected),
        { reveal }
      )

    const change = (change: (email: Email) => Email) => (now: Now) => {
      const email = change(now.email)
      const { selected } = now
      return { email, path: selected && followPart(now.email, email, selected) }
    }

    return {
      /** Everything from the start, with another email */
      begin: (email: Email, at?: number) => setState(begin(email, at)),
      /** For a page that was made before somebody saw it */
      openedAt: (at: number) =>
        setState((state) => {
          const { steps } = state.history
          const history = {
            ...state.history,
            steps: steps.with(0, { ...steps[0], at }),
          }
          return { ...state, history }
        }),
      select: (selected?: Path, { write = false, reveal = false } = {}) =>
        setState(({ history, reveal: count, waiting }) => ({
          waiting,
          history: replaceNow(history, { ...stateNow(history), selected }),
          writing: write,
          reveal: count + (reveal ? 1 : 0),
        })),
      stopWriting: () => setState((state) => ({ ...state, writing: false })),
      /** Any other change, by its name. With `join`, several in a row are one step. */
      change: (name: string, by: (email: Email) => Email, join?: Join) =>
        step(name, change(by), { join }),
      /** All of it, with another one. Undo brings the old one back. */
      replace: (email: Email) => step(did.replaced, () => ({ email })),
      /** Something comes later for this block. Only the last one counts. */
      wait: (path: Path) => {
        const key = Symbol()
        setState((state) => ({
          ...state,
          waiting: [...without(state.waiting, path), { key, path }],
        }))
        return key
      },
      stopWaiting: (path: Path) =>
        setState((state) => ({ ...state, waiting: without(state.waiting, path) })),
      /** It is here, or it won't come. Nothing happens if the block is gone. */
      arrived: (key: symbol, name: string, by?: (email: Email, path: Path) => Email) =>
        setState((state) => {
          const here = state.waiting.find((each) => each.key === key)
          if (!here) return state
          const waiting = state.waiting.filter((each) => each !== here)
          const next = { ...state, waiting }
          return by
            ? after(
                next,
                name,
                change((email) => by(email, here.path))
              )
            : next
        }),
      put: (part: Movable, to: Path) =>
        step(
          did.added(partName(part)),
          ({ email }) => addPart(email, likeTheRest(email, part, to), to, root),
          { reveal: true, write: true }
        ),
      /** Without dragging: behind what is selected. */
      add: (part: Movable) =>
        step(
          did.added(partName(part)),
          ({ email, selected }) => {
            const to = placeFor(email, part, selected, root)
            return to && addPart(email, likeTheRest(email, part, to), to, root)
          },
          { reveal: true, write: true }
        ),
      move: (from: Path, to: Path, options?: { reveal: boolean }) =>
        step(
          ({ email }) => did.moved(partName(partAt(email, from)!)),
          ({ email }) => movePart(email, from, to, root),
          options
        ),
      step: (by: 1 | -1) =>
        onSelected(did.moved, (email, path) => stepPart(email, path, by, root)),
      copy: () => onSelected(did.copied, (email, path) => copyPart(email, path, root)),
      remove: () =>
        onSelected(
          did.removed,
          (email, path) => ({ email: removePart(email, path, root) }),
          false
        ),
      /** From a block to its section, and then to nothing. */
      selectAround: () =>
        setState((state) => {
          if (state.writing) return { ...state, writing: false }
          const now = stateNow(state.history)
          const { selected: from } = now
          const selected = from && from.length > 1 ? sectionOf(from) : undefined
          return {
            ...state,
            history: replaceNow(state.history, { ...now, selected }),
          }
        }),
      undo: () => go(undo),
      redo: () => go(redo),
      goTo: (step: number) => go((history) => goTo(history, step)),
    }
  }, [root])

  const { history, writing, reveal, waiting } = state
  return {
    ...stateNow(history),
    root,
    writing,
    reveal,
    history,
    isWaiting: (path: Path) => waiting.some((each) => samePath(each.path, path)),
    canUndo: history.now > 0,
    canRedo: history.now < history.steps.length - 1,
    ...actions,
  }
}

const without = (waiting: readonly Waiting[], path: Path) =>
  waiting.filter((each) => !samePath(each.path, path))

const follow = (waiting: readonly Waiting[], before: Email, after: Email) =>
  waiting.flatMap(({ key, path }) => {
    const found = findAgain(before, after, path)
    return found ? [{ key, path: found }] : []
  })

export type Editor = ReturnType<typeof useEditor>
