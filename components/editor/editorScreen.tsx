"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react"

import { dialogButton } from "@/components/app/dialog"
import { useFrame } from "@/components/app/frameContext"
import { PageHeading } from "@/components/app/pageHeading"
import { problemText } from "@/components/app/problems"
import { EmailFrame, type Screen, screens } from "@/components/emails/emailFrame"
import { EmailPreview } from "@/components/emails/emailPreview"
import { emailsPages } from "@/components/emails/emailsPages"
import type { ApiError } from "@/lib/apiResult"
import { longestName } from "@/lib/designs"
import type { Movable } from "@/lib/editor/change"
import { colorsIn } from "@/lib/editor/colors"
import { type Dragged, dropPlaceAt } from "@/lib/editor/dropPlaces"
import { isSection, partAt, type Path, samePath } from "@/lib/editor/parts"
import { exportEmail, gmailCutsAt } from "@/lib/email/export"
import type { Email } from "@/lib/email/model"
import { useLatest } from "@/lib/useLatest"

import { Canvas } from "./canvas"
import { Controls } from "./controls"
import { editorCopy as copy } from "./editorCopy"
import { Elements, type Folds } from "./elements"
import { EmailColors } from "./fields/colorField"
import { FinishedEmails } from "./finishedEmails"
import { HistoryList } from "./historyList"
import { type Opened, openDesign } from "./openDesign"
import { PageSettings } from "./pageSettings"
import { Panel, type PanelTab } from "./panel"
import { SaveQuestion } from "./saveStatus"
import { Steps, TopBar } from "./topBar"
import { useCanvas } from "./useCanvas"
import { type Drag, useDrag } from "./useDrag"
import { type Editor, useEditor } from "./useEditor"
import { KeepingContext, useKept } from "./useKept"
import { useSaving } from "./useSaving"
import { useSize } from "./useView"

/** Around the email, in px */
const around = 32

/**
 * Opens what the address says each time somebody comes here. The page stays in
 * memory after leaving it, so without the number it would show the last email.
 */
export function EditorScreen() {
  const [visit, setVisit] = useState(0)
  const again = useCallback(() => setVisit((n) => n + 1), [])
  useEffect(() => again, [again])
  return <Opening key={visit} onOpenAgain={again} />
}

function Opening({ onOpenAgain }: { onOpenAgain: () => void }) {
  const { id: person } = useFrame().me
  const [opened, setOpened] = useState<Opened | ApiError>()
  useEffect(() => {
    let gone = false
    void openDesign(person).then((next) => {
      if (!gone) setOpened(next)
    })
    return () => {
      gone = true
    }
  }, [person])
  if (!opened) return null
  return "work" in opened ? (
    <EditorView opened={opened} onOpenAgain={onOpenAgain} />
  ) : (
    <NotOpened error={opened} onOpenAgain={onOpenAgain} />
  )
}

function NotOpened({
  error,
  onOpenAgain,
}: {
  error: ApiError
  onOpenAgain: () => void
}) {
  const words = copy.open
  // 400: the address has something that can't be an email.
  const gone = error.status === 404 || error.status === 400
  const button = `mt-4 ${dialogButton("strong")}`
  return (
    <div className="flex h-full flex-col items-center justify-center pb-20 text-center">
      <h1 className="text-[17px]/6 text-ink">{gone ? words.gone : words.problem}</h1>
      <p className="mt-1">{gone ? words.goneText : problemText(error)}</p>
      {gone ? (
        <Link href={emailsPages.saved} className={button}>
          {words.back}
        </Link>
      ) : (
        <>
          <button type="button" onClick={onOpenAgain} className={button}>
            {words.again}
          </button>
          <Link href={emailsPages.saved} className={`mt-2 ${dialogButton("quiet")}`}>
            {words.back}
          </Link>
        </>
      )}
    </div>
  )
}

const root: Path = []

/** The bar at the top, the email, and the panel beside it. */
function EditorView({
  opened,
  onOpenAgain,
}: {
  opened: Opened
  onOpenAgain: () => void
}) {
  const [name, setName] = useState(opened.work.name)
  const [tab, setTab] = useState<PanelTab>("elements")
  const [folds, setFolds] = useState<Folds>({})
  const editor = useTabs(useEditor(opened.work.email, root), setTab)
  const { email } = editor
  const { state, saved, problem, saveNow, saveAsNew, drop } = useSaving(opened, {
    name,
    email,
  })
  const router = useRouter()
  useTabName(saved && name)

  const layer = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const size = useSize(scroller)
  const [screen, setScreen] = useState<Screen>("computer")
  const scrollbar = size?.scrollbar ?? 0
  const width =
    screen === "phone"
      ? screens.phone.window
      : Math.max((size?.width ?? 0) + scrollbar - 2 * around, screens.computer.window)
  const canvas = useCanvas(email, width)
  const height = Math.max(canvas.height, (size?.height ?? 0) - 2 * around)

  // Only as long as nothing else has happened to the email
  const [landing, setLanding] = useState<{ at: number; email: Email }>()
  const landsAt = landing?.email === email && !editor.writing ? landing.at : undefined

  const findPlace = useCallback(
    (dragged: Dragged, [x, y]: readonly [number, number]) => {
      const area = scroller.current?.getBoundingClientRect()
      const zero = layer.current?.getBoundingClientRect()
      if (!area || !zero) return
      if (x < area.left || x > area.right || y < area.top || y > area.bottom) return
      return dropPlaceAt(
        email,
        canvas.boxes,
        dragged,
        [x - zero.left, y - zero.top],
        root
      )
    },
    [email, canvas.boxes]
  )
  /** What a new block looks like can be changed at once. A section wants to be filled. */
  const showNew = (part: Movable) => setTab(isSection(part) ? "elements" : "controls")
  const { drag, press } = useDrag({
    scroller,
    findPlace,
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
  const getColors = useLatest(() => colorsIn(email, 16))
  const [previewing, setPreviewing] = useState(false)
  useKeys(editor, saveNow, {
    off: previewing,
    letGo: landsAt === undefined ? undefined : () => setLanding(undefined),
  })

  const stepsBar = useRef<HTMLDivElement>(null)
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

  function keepMine() {
    const mine =
      problem?.error.status === 404
        ? name
        : copy.save.mine(name.slice(0, longestName - 10))
    setName(mine)
    saveAsNew({ name: mine, email })
  }
  function letGo() {
    drop()
    if (problem?.error.status === 404) router.push(emailsPages.saved)
    else onOpenAgain()
  }

  return (
    <EmailColors value={getColors}>
      <KeepingContext value={keeping}>
        <div
          className={`flex h-full flex-col text-sm/5 ${drag ? "cursor-grabbing select-none [&_*]:cursor-grabbing!" : ""}`}
        >
          <PageHeading>{name}</PageHeading>
          <TopBar
            editor={editor}
            name={name}
            onName={setName}
            saving={state}
            onSaveAgain={saveNow}
            screen={screen}
            onScreen={(next) => {
              setScreen(next)
              scroller.current?.scrollTo({ top: 0 })
            }}
            onPreview={() => setPreviewing(true)}
          />
          <div className="flex min-h-0 flex-1">
            <div className="relative min-w-0 flex-1">
              <div
                ref={scroller}
                className="absolute inset-0 overflow-x-hidden overflow-y-auto p-8 [scrollbar-gutter:stable]"
                // The scrollbar is a part of the room on the right.
                style={{ paddingRight: around - scrollbar }}
                onPointerDown={(event) => {
                  if (event.target === event.currentTarget) editor.select()
                }}
              >
                <Canvas
                  editor={editor}
                  canvas={canvas}
                  screen={screen}
                  width={width}
                  height={height}
                  drag={drag}
                  press={press}
                  landing={landsAt}
                  onLanding={(at) => {
                    editor.select()
                    setLanding({ at, email })
                    setFolds((folds) => ({ ...folds, basic: false, hero: true }))
                    setTab("elements")
                  }}
                  onPreBuilt={() => setTab("preBuilt")}
                  layer={layer}
                  scroller={scroller}
                />
              </div>
              <div
                ref={stepsBar}
                role="toolbar"
                aria-label={copy.steps}
                className="small-bar absolute bottom-4 left-4 z-30"
              >
                <Steps editor={editor} side="top" className="size-7.5 rounded-[9px]" />
                <span aria-hidden className="mx-1 h-5 w-px bg-line" />
                <HistoryList editor={editor} beside={stepsBar} />
              </div>
            </div>
            <Panel tab={tab} onTab={setTab}>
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
                />
              )}
              {tab === "controls" && <Controls editor={editor} />}
              {tab === "page" && <PageSettings editor={editor} />}
              {tab === "preBuilt" && (
                <FinishedEmails isEmpty={!email.stripes.length} onUse={replace} />
              )}
            </Panel>
          </div>
          <SaveQuestion problem={problem} onKeep={keepMine} onLetGo={letGo} />
          {drag && <InHand drag={drag} />}
          {previewing && (
            <Preview email={email} name={name} onClose={() => setPreviewing(false)} />
          )}
        </div>
      </KeepingContext>
    </EmailColors>
  )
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

/** The email as people get it, on both screens. If it is too long, it says so. */
function Preview({
  email,
  name,
  onClose,
}: {
  email: Email
  name: string
  onClose: () => void
}) {
  const { size, isLong } = useMemo(
    () => exportEmail(email, name, location.origin),
    [email, name]
  )
  return (
    <EmailPreview
      id="preview"
      name={name}
      kind={isLong ? copy.export.long(size, gmailCutsAt) : copy.preview}
      email={email}
      onClose={onClose}
    />
  )
}

/** What is being dragged, beside the mouse */
function InHand({ drag: { at, name, Icon, picture } }: { drag: Drag }) {
  const [left, top] = [at[0] + 10, at[1] + 10]
  const box = "pointer-events-none fixed z-50"
  if (picture) {
    return (
      <div
        className={`${box} w-82.5 -rotate-3 overflow-hidden rounded-xl bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.35),0_0_0_2.5px_rgb(255_255_255/0.75),0_26px_50px_-14px_rgb(0_0_0/0.6)]`}
        style={{ left, top }}
      >
        <Carried picture={picture} name={name} />
      </div>
    )
  }
  return (
    <div
      className={`${box} flex h-16.5 min-w-19.5 -rotate-4 flex-col items-center justify-center gap-1 rounded-2xl bg-(--dialog) px-2 text-xs/3.75 text-ink shadow-[0_0_0_1px_rgb(0_0_0/0.4),0_0_0_2.5px_rgb(255_255_255/0.75),0_24px_40px_-12px_rgb(0_0_0/0.55)]`}
      style={{ left, top }}
    >
      {Icon && <Icon className="size-6.25 text-icon" />}
      {name}
    </div>
  )
}

/** In px: how wide a section is in the hand, and how much of it can be seen */
const carried = { width: 330, most: 260 }

function Carried({ picture, name }: { picture: Email; name: string }) {
  const [height, setHeight] = useState(200)
  const scale = carried.width / screens.computer.shown
  return (
    <div
      className="relative"
      style={{ height: Math.min(height * scale, carried.most) }}
    >
      <EmailFrame
        small
        email={picture}
        title={name}
        screen="computer"
        scale={String(scale)}
        height={height}
        onHeight={setHeight}
      />
    </div>
  )
}

/**
 * A new email keeps the name of the page until it is saved. Next.js may write the
 * page's own name a moment later than us, so this looks after it.
 */
function useTabName(name: string | undefined) {
  useLayoutEffect(() => {
    if (!name) return
    const title = `${name} | SENDBOX`
    const write = () => {
      if (document.title !== title) document.title = title
    }
    write()
    const observer = new MutationObserver(write)
    observer.observe(document.head, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [name])
}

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

function useKeys(
  editor: Editor,
  saveNow: () => void,
  {
    off,
    letGo,
  }: {
    /** While the email can't be seen, only saving works. */
    off: boolean
    /** What Escape does before anything else, if there is something */
    letGo?: () => void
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
      if (off) return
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
        // Not the browser's bookmark
        if (key === "d") return run(editor.copy)
        return
      }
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
  }, [editor, saveNow, off, letGo])
}
