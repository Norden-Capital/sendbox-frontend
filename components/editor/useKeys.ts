import { useEffect } from "react"

import { partAt, type Path, samePath } from "@/lib/editor/parts"
import type { Email } from "@/lib/email/model"

import type { Editor } from "./useEditor"

/** All sections, or all blocks and empty columns, in the order they are read. */
function samePlaces({ stripes }: Email, path: Path): Path[] {
  if (path.length === 1) return stripes.map((_, s) => [s])
  return stripes.flatMap(({ structures }, s) =>
    structures.flatMap(({ containers }, r) =>
      containers.flatMap(({ blocks }, c): Path[] =>
        blocks.length ? blocks.map((_, b) => [s, r, c, b]) : [[s, r, c]]
      )
    )
  )
}

/** What lies over the editor and closes by itself with Escape */
const openThings = ".flyout[data-open], [role=alertdialog]"

/** What the keyboard does in an email, as long as nobody writes in a field. */
export function useKeys(
  editor: Editor,
  saveNow: () => void,
  {
    off,
    letGo,
    isElsewhere,
  }: {
    /**
     * While the email can't be seen, only saving works. Without "editing", going back
     * and forward does too.
     */
    off: boolean | "editing"
    /** What Escape does before anything else, if there is something */
    letGo?: () => void
    /** Where keys belong to something else */
    isElsewhere?: (event: KeyboardEvent) => boolean
  }
) {
  useEffect(() => {
    let something = false
    // Before it closes, or nobody would know any more that it was there.
    function look(event: KeyboardEvent) {
      if (event.key === "Escape") something = !!document.querySelector(openThings)
    }
    function press(event: KeyboardEvent) {
      const target = event.target as HTMLElement
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault()
        return saveNow()
      }
      if (off === true || isElsewhere?.(event)) return
      if (event.defaultPrevented && event.key !== "Escape") return
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return
      const control = event.ctrlKey || event.metaKey
      const key = event.key.toLowerCase()
      const run = (action: () => void) => {
        event.preventDefault()
        action()
      }
      if (control && !event.altKey) {
        if (key === "z") return run(event.shiftKey ? editor.redo : editor.undo)
        if (key === "y") return run(editor.redo)
        if (off) return
        // Not the browser's bookmark
        if (key === "d") return run(editor.copy)
        return
      }
      if (off) return
      if (key === "escape") return something || run(letGo ?? editor.selectAround)
      if (target.isContentEditable || target.closest(openThings)) return
      const { email, selected } = editor
      if (!selected) return
      if (key === "delete" || key === "backspace") return run(editor.remove)
      if (key === "enter") {
        // This presses the button that has the keyboard, for example a tool.
        if (target.closest("button, a, [role=slider], [role=separator]")) return
        const text = partAt(email, selected)?.type === "text"
        // Into a section, to the first thing in it
        const first = samePlaces(email, [0, 0, 0, 0]).find(([s]) => s === selected[0])
        const into = selected.length === 1 ? first : selected
        return run(() => editor.select(into, { write: text, reveal: true }))
      }
      const by = key === "arrowdown" ? 1 : key === "arrowup" ? -1 : undefined
      if (!by) return
      if (event.altKey) return run(() => editor.step(by))
      const beside = samePlaces(email, selected)
      const next = beside[beside.findIndex((path) => samePath(path, selected)) + by]
      if (next) run(() => editor.select(next, { reveal: true }))
    }
    window.addEventListener("keydown", look, true)
    window.addEventListener("keydown", press)
    return () => {
      window.removeEventListener("keydown", look, true)
      window.removeEventListener("keydown", press)
    }
  }, [editor, saveNow, off, letGo, isElsewhere])
}
