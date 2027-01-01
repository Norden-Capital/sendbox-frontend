import { useCallback, useMemo, useRef, useState } from "react"

import { isSection, type Path } from "@/lib/editor/parts"
import type { Movable } from "@/lib/editor/change"
import { type Boxes, type Dragged, dropPlaceAt } from "@/lib/editor/dropPlaces"
import type { Email } from "@/lib/email/model"
import { useLatest } from "@/lib/useLatest"

import { Controls } from "./controls"
import { Elements, type Folds } from "./elements"
import { FinishedEmails } from "./finishedEmails"
import { PageSettings } from "./pageSettings"
import type { PanelTab } from "./panel"
import { useDrag } from "./useDrag"
import type { Editor } from "./useEditor"
import { useKept } from "./useKept"

const root: Path = []

/**
 * What the email and the panel have to do with each other: which tab belongs to what is
 * selected, what is dragged from one into the other, and where the next thing lands.
 */
export function useParts(
  own: Editor,
  {
    scroller,
    layer,
    getBoxes,
    isCovered,
    room,
  }: {
    scroller: React.RefObject<HTMLElement | null>
    /** Its place in the window is where the email starts. */
    layer: React.RefObject<HTMLElement | null>
    /** Where each part is now, from there */
    getBoxes: () => Boxes
    /** Whether something else lies over the email at a point in the window */
    isCovered?: (at: readonly [number, number]) => boolean
    /** How wide the pictures in the panel can be, in px */
    room?: number
  }
) {
  const [tab, setTab] = useState<PanelTab>("elements")
  const [folds, setFolds] = useState<Folds>({})
  const editor = useTabs(own, setTab)
  const { email } = editor

  // Only as long as nothing else has happened to the email
  const [landing, setLanding] = useState<{ at: number; email: Email }>()
  const landsAt = landing?.email === email && !editor.writing ? landing.at : undefined

  const findPlace = (dragged: Dragged, [x, y]: readonly [number, number]) => {
    const area = scroller.current?.getBoundingClientRect()
    const zero = layer.current?.getBoundingClientRect()
    if (!area || !zero) return
    if (isCovered?.([x, y])) return
    if (x < area.left || x > area.right || y < area.top || y > area.bottom) return
    return dropPlaceAt(email, getBoxes(), dragged, [x - zero.left, y - zero.top], root)
  }
  /** What a new block looks like can be changed at once. A section wants to be filled. */
  const showNew = (part: Movable) => setTab(isSection(part) ? "elements" : "controls")
  const { drag, press } = useDrag({
    scroller,
    findPlace,
    isCovered,
    onDrop: ({ part, from }, { to }) => {
      if (from) return editor.move(from, to)
      editor.put(part, to)
      showNew(part)
    },
  })
  const add = useLatest((part: Movable) => {
    if (landsAt === undefined) editor.add(part)
    else editor.put(part, [landsAt])
    showNew(part)
  })
  const replace = useLatest(editor.replace)
  const fold = useCallback(
    (name: string, open: boolean) => setFolds((folds) => ({ ...folds, [name]: open })),
    []
  )

  const kept = useKept()
  const keptGroup = useRef<HTMLElement>(null)
  const { keep } = kept
  const keeping = useMemo(
    () => ({
      keep,
      onShow() {
        setFolds((folds) => ({ ...folds, kept: true }))
        setTab("elements")
        requestAnimationFrame(() => {
          keptGroup.current?.scrollIntoView({ block: "nearest" })
          keptGroup.current
            ?.querySelector<HTMLElement>("li button")
            ?.focus({ preventScroll: true })
        })
      },
    }),
    [keep]
  )

  return {
    editor,
    tab,
    setTab,
    drag,
    /** For KeepingContext */
    keeping,
    /** What Escape does before anything else, if there is something */
    letGo: landsAt === undefined ? undefined : () => setLanding(undefined),
    /** For the canvas */
    onCanvas: {
      editor,
      drag,
      press,
      landing: landsAt,
      onLanding: (at: number) => {
        editor.select()
        setLanding({ at, email })
        setFolds((folds) => ({ ...folds, basic: false, hero: true }))
        setTab("elements")
      },
      onPreBuilt: () => setTab("preBuilt"),
    },
    /** What the panel shows */
    content: (
      <>
        {tab === "elements" && (
          <Elements
            folds={folds}
            onFold={fold}
            landing={landsAt !== undefined}
            held={drag && !drag.from ? drag.name : undefined}
            press={press}
            onAdd={add}
            kept={kept}
            keptRef={keptGroup}
            room={room}
          />
        )}
        {tab === "controls" && <Controls editor={editor} />}
        {tab === "page" && <PageSettings editor={editor} />}
        {tab === "preBuilt" && (
          <FinishedEmails isEmpty={!email.stripes.length} onUse={replace} room={room} />
        )}
      </>
    ),
  }
}

/** Selecting something shows its settings. With nothing selected, there are none. */
function useTabs(
  editor: Editor,
  setTab: (change: (tab: PanelTab) => PanelTab) => void
): Editor {
  const { select, selectAround, remove, selected, writing } = editor
  return useMemo(() => {
    const show = (some: boolean) =>
      setTab((tab) => (some ? "controls" : tab === "controls" ? "elements" : tab))
    return {
      ...editor,
      select: (path, options) => {
        select(path, options)
        show(!!path)
      },
      selectAround: () => {
        selectAround()
        if (!writing) show(!!selected && selected.length > 1)
      },
      remove: () => {
        remove()
        show(false)
      },
    }
  }, [editor, select, selectAround, remove, selected, writing, setTab])
}
