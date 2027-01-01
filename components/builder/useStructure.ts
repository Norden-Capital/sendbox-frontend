import { useEffect, useMemo, useRef, useState } from "react"

import { editorCopy } from "@/components/editor/editorCopy"
import { iconOf } from "@/components/editor/elements"
import { useDrag } from "@/components/editor/useDrag"
import type { Editor } from "@/components/editor/useEditor"
import { isEmpty, type Movable, sectionOf } from "@/lib/editor/change"
import { levels, type Path, pathText, samePath } from "@/lib/editor/parts"
import {
  followSections,
  isHiddenOn,
  type Line,
  lineKey,
  lineOf,
  linesOf,
  listPlaceAt,
} from "@/lib/editor/tree"
import { useLatest } from "@/lib/useLatest"

/** From one line to the next, and the gap between them. In px, also in app/panels.css. */
const lineHeight = 34
const lineGap = 2
/** Somebody who holds a block waits this long over a closed section. In ms. */
const opensAfter = 600
/** How far the line starts that shows where something lands, by the level. In px. */
const setIn = [0, 0, 20, 40]

/** What a click on a line selects. A column with something in it belongs to its section. */
const targetOf = ({ path, part }: Line) =>
  path.length === levels.column && !isEmpty(part) ? sectionOf(path) : path

/**
 * The email as a list: which sections are open, which line has the keyboard, and what is
 * dragged from one line to another. All of it follows what happens to the email.
 */
export function useStructure(editor: Editor, screen: "computer" | "phone") {
  const { email, selected } = editor
  const [open, setOpen] = useState<ReadonlySet<number>>(new Set())
  /** Where the keyboard is. It stays there when what was selected is gone. */
  const [own, setOwn] = useState<Path>()
  const [last, setLast] = useState({ email, selected })
  if (last.email !== email || last.selected !== selected) {
    setLast({ email, selected })
    let next = open
    if (last.email !== email) {
      const now = followSections(last.email, email)
      next = new Set([...open].flatMap((s) => now.get(s) ?? []))
    }
    // Selected again is selected too, but not with each letter that somebody writes.
    const isNew = last.email === email || !samePath(last.selected, selected)
    if (selected && isNew) {
      if (selected.length > 1) next = new Set([...next, selected[0]])
      // On the line of a column, the section is selected.
      const stays = own?.length === levels.column && samePath(sectionOf(own), selected)
      if (!stays) setOwn(selected)
    }
    if (next !== open) setOpen(next)
  }

  const lines = useMemo(() => linesOf(email, open), [email, open])
  const active = Math.max(0, own ? lineOf(lines, own) : 0)
  const marked = selected ? lineOf(lines, selected) : -1
  /** What is selected lies in this closed section, and has no line now. */
  const isAround =
    marked >= 0 &&
    !samePath(lines[marked].path, selected) &&
    lines[marked].opens &&
    !open.has(lines[marked].path[0])

  const scroller = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const { drag, press } = useDrag({
    scroller,
    findPlace: ({ part }, [x, y]) => {
      const area = scroller.current?.getBoundingClientRect()
      const own = list.current?.getBoundingClientRect()
      if (!area || !own) return
      if (x < area.left || x > area.right || y < area.top || y > area.bottom) return
      const place = listPlaceAt(email, lines, part, (y - own.top) / lineHeight)
      if (!place) return
      const { to, line, level, into } = place
      const left = into ? 0 : setIn[level]
      return {
        to,
        area: into,
        mark: {
          left,
          top: line * lineHeight - (into ? 0 : lineGap / 2 + 2),
          width: own.width - left,
          height: into ? lineHeight - lineGap : 4,
        },
      }
    },
    onDrop: ({ from }, { to }) => {
      if (from) editor.move(from, to, { reveal: true })
    },
  })

  const fold = useLatest((section: number, opens = !open.has(section)) => {
    const next = new Set(open)
    if (opens) next.add(section)
    else next.delete(section)
    setOpen(next)
  })

  const over = drag?.place?.area ? drag.place.to[0] : undefined
  const waitsAt = over !== undefined && !open.has(over) ? over : undefined
  useEffect(() => {
    if (waitsAt === undefined) return
    const timer = setTimeout(() => fold(waitsAt, true), opensAfter)
    return () => clearTimeout(timer)
  }, [waitsAt, fold])

  // What gets the mark comes into view. Not while somebody only folds or scrolls.
  useEffect(() => {
    const view = scroller.current
    const box = list.current
    if (!view || !box || !selected) return
    const line = lineOf(lines, own ?? selected)
    if (line < 0) return
    const top = box.offsetTop + line * lineHeight
    const room = lineHeight / 2
    if (top - room < view.scrollTop) view.scrollTop = top - room
    else if (top + lineHeight + room > view.scrollTop + view.clientHeight) {
      view.scrollTop = top + lineHeight + room - view.clientHeight
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, own])

  const choose = (at: number) => {
    const line = lines[Math.min(Math.max(at, 0), lines.length - 1)]
    if (!line) return
    setOwn(line.path)
    editor.select(targetOf(line), { reveal: true })
  }
  const take = useLatest((event: React.PointerEvent, key: string) => {
    const at = lines.findIndex((line) => lineKey(line) === key)
    const line = lines[at]
    if (!line) return
    const { part, path } = line
    const name = editorCopy.nameOf(part)
    press(
      event,
      path.length === levels.column
        ? undefined
        : { part: part as Movable, from: path, name, Icon: iconOf(name) },
      () => choose(at)
    )
  })

  const [pointed, setPointed] = useState<Path>()
  const point = useLatest((key: string | undefined) => {
    const line = lines.find((line) => lineKey(line) === key)
    setPointed(line?.path)
  })

  /** As in every tree. What it doesn't know goes on to the keys of the email. */
  function onKeyDown(event: React.KeyboardEvent) {
    const { key, altKey } = event
    const line = lines[active]
    if (!line || event.target !== event.currentTarget) return
    const control = event.ctrlKey || event.metaKey
    if (control || altKey || key === "Delete" || key === "Backspace") {
      // On a column, this would be about the whole section.
      const isAbout = altKey ? /^Arrow(Up|Down)$/ : control ? /^d$/i : /^/
      if (isAbout.test(key) && !samePath(line.path, selected)) event.preventDefault()
      return
    }
    const [s] = line.path
    const isOpen = line.opens && open.has(s)
    const around = lines.findLastIndex(
      ({ level }, at) => at < active && level < line.level
    )
    const does: Record<string, (() => void) | undefined> = {
      ArrowDown: () => choose(selected || own ? active + 1 : 0),
      ArrowUp: () => choose(active - 1),
      Home: () => choose(0),
      End: () => choose(lines.length - 1),
      ArrowRight: () => {
        if (line.opens && !isOpen) fold(s, true)
        else if (lines[active + 1]?.level > line.level) choose(active + 1)
      },
      ArrowLeft: () => {
        if (isOpen && line.level === 1) fold(s, false)
        else if (around >= 0) choose(around)
      },
      " ": () => choose(active),
    }
    const run = does[key]
    if (!run) return
    event.preventDefault()
    run()
  }

  return {
    drag,
    /** What somebody points at in the list */
    pointed: drag ? undefined : pointed,
    /** For the list itself */
    onList: {
      editor,
      lines,
      open,
      active,
      marked,
      isAround,
      drag,
      scroller,
      list,
      isHidden: (path: Path) => isHiddenOn(email, path, screen),
      fold,
      take,
      point,
      onKeyDown,
    },
  }
}

/** A line, for the keyboard and screen readers */
export const lineId = (path: Path) => `line-${pathText(path)}`
