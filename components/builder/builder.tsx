"use client"

import { useRouter } from "next/navigation"
import { useEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"

import { PageHeading } from "@/components/app/pageHeading"
import { useFrame } from "@/components/app/frameContext"
import { editorCopy } from "@/components/editor/editorCopy"
import { EmailColors } from "@/components/editor/fields/colorField"
import { InHand } from "@/components/editor/inHand"
import { Panel } from "@/components/editor/panel"
import { SaveQuestion } from "@/components/editor/saveStatus"
import { useEditor } from "@/components/editor/useEditor"
import { KeepingContext } from "@/components/editor/useKept"
import { useKeys } from "@/components/editor/useKeys"
import { LineSigns } from "@/components/editor/signs"
import { useParts } from "@/components/editor/useParts"
import { useTabName } from "@/components/editor/useTabName"
import { useSavedPlace } from "@/components/emails/savedPlace"
import { longestName } from "@/lib/designs"
import { colorsIn } from "@/lib/editor/colors"
import type { Boxes } from "@/lib/editor/dropPlaces"
import type { Path } from "@/lib/editor/parts"
import { type Email, emailVersion } from "@/lib/email/model"
import { useLatest } from "@/lib/useLatest"
import { cn } from "@/lib/utils"

import { builderCopy } from "./builderCopy"
import { BuilderHeader } from "./builderHeader"
import { type Device, type DeviceKind, devices } from "./devices"
import { DotPattern } from "./dotPattern"
import { screenOf } from "./editing"
import { HtmlSheet } from "./htmlSheet"
import { isInWindow } from "./keys"
import type { Opened } from "./openEmail"
import { LongNote } from "./longNote"
import { panelRoom } from "./room"
import { Scroller } from "./scroller"
import { Sheet } from "./sheet"
import { StepsBox } from "./stepsBox"
import { Structure } from "./structure"
import { useSave } from "./useSave"
import { useStructure } from "./useStructure"
import { ViewSwitch } from "./viewSwitch"

const root: Path = []
/** Until the email is there */
const nothing: Email = { version: emailVersion, background: "#ffffff", stripes: [] }

/**
 * The new email builder: its bar, and the email on the dots. Until the email is there,
 * an empty page lies in its place, and what needs the email can't be used.
 */
export function Builder({
  opened,
  onOpenAgain,
}: {
  opened: Opened | undefined
  onOpenAgain: () => void
}) {
  const own = useEditor(opened?.work.email ?? nothing, root, 0)
  const [name, setName] = useState(opened?.work.name ?? "")
  const [from, setFrom] = useState(opened)
  if (from !== opened) {
    setFrom(opened)
    own.begin(opened?.work.email ?? nothing, 0)
    setName(opened?.work.name ?? "")
  }
  // The page is made before somebody sees it, and the time is when they do.
  const { openedAt } = own
  useEffect(() => openedAt(Date.now()), [opened, openedAt])
  const { email } = own
  const work = useMemo(() => (from ? { name, email } : undefined), [from, name, email])
  const { step, isSaved, unsaved, wouldBeLost, problem, save, saveAsNew, drop } =
    useSave(opened, work)
  useTabName(work?.name)
  const router = useRouter()
  const savedPlace = useSavedPlace(isSaved ? { folderId: opened?.folderId } : undefined)
  /** As soon as it is saved. If that doesn't work, it stays here. */
  const [closes, setCloses] = useState(false)
  if (closes && step !== "saving" && step !== "saved") setCloses(false)
  useEffect(() => {
    if (closes && step === "saved") router.push(savedPlace)
  }, [closes, step, router, savedPlace])

  const [kind, setKind] = useState<DeviceKind>("desktop")
  /** Each kind keeps its own. */
  const [chosen, setChosen] = useState<Record<DeviceKind, Device>>({
    desktop: devices.desktop[0],
    tablet: devices.tablet[0],
    mobile: devices.mobile[0],
  })
  const [previewed, setPreviewed] = useState(false)
  /** Whether the HTML lies beside the email */
  const [html, setHtml] = useState(false)
  const [window, ground] = useWidth()
  const place = html ? "html" : previewed ? "whole" : "editing"
  /** What is written is then shown by the email itself again. */
  const look = (change: () => void) => {
    own.stopWriting()
    change()
  }

  const layer = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const boxesRef = useRef<Boxes>(new Map())
  /** What floats over the page: nothing lands below it. */
  const panel = useRef<HTMLElement>(null)
  const structure = useRef<HTMLElement>(null)
  const isCovered = ([x, y]: readonly [number, number]) =>
    [panel, structure].some(({ current }) => {
      const box = current?.getBoundingClientRect()
      return !!box && x >= box.left && x <= box.right && y >= box.top && y <= box.bottom
    })
  const { editor, tab, setTab, drag, keeping, letGo, onCanvas, content } = useParts(
    own,
    {
      scroller,
      layer,
      getBoxes: () => boxesRef.current,
      isCovered,
      room: panelRoom,
    }
  )
  const list = useStructure(editor, screenOf(chosen[kind].width))
  const inHand = drag ?? list.drag
  const getColors = useLatest(() => colorsIn(email, 16))
  const { popups } = useFrame()
  useKeys(editor, save, {
    off: !work || (place !== "editing" && "editing"),
    letGo,
    isElsewhere: isInWindow,
  })

  const deleted = problem?.error.status === 404
  function keepMine() {
    if (!work) return
    const { mine } = editorCopy.save
    const name = deleted ? work.name : mine(work.name.slice(0, longestName - 10))
    setName(name)
    saveAsNew({ ...work, name })
  }
  function startAgain() {
    drop()
    if (deleted) router.push(savedPlace)
    else onOpenAgain()
  }

  return (
    <LineSigns value>
      <EmailColors value={getColors}>
        <KeepingContext value={keeping}>
          <Ground
            ref={ground}
            dragging={!!inHand}
            onPointerDown={(event) => {
              if (place === "editing" && event.target === event.currentTarget) {
                editor.select()
              }
            }}
          >
            <PageHeading>{builderCopy.title}</PageHeading>
            <BuilderHeader
              work={work}
              onName={setName}
              step={step}
              unsaved={unsaved}
              asksFirst={wouldBeLost}
              closesTo={savedPlace}
              previewed={previewed}
              onPreview={(previewed) => look(() => setPreviewed(previewed))}
              onSave={save}
              onSaveAndClose={() => {
                save()
                setCloses(true)
              }}
            >
              <ViewSwitch
                kind={kind}
                chosen={chosen}
                html={html}
                canOpenHtml={!!work}
                onDevice={(next, device) =>
                  look(() => {
                    setKind(next)
                    setChosen({ ...chosen, [next]: device })
                  })
                }
                onHtml={(html) => look(() => setHtml(html))}
              />
            </BuilderHeader>
            {work && <HtmlSheet work={work} open={html} />}
            <Sheet
              email={work?.email}
              name={work?.name ?? ""}
              width={chosen[kind].width}
              window={window}
              place={place}
              received={previewed}
              likely={[chosen.mobile.width, chosen.tablet.width]}
              editing={{
                ...onCanvas,
                layer,
                scroller,
                boxesRef,
                pointedAt: list.pointed,
              }}
            />
            <Structure
              {...list.onList}
              ref={structure}
              waits={!work}
              off={place !== "editing"}
            />
            <Panel
              ref={panel}
              tab={tab}
              onTab={setTab}
              Scroller={Scroller}
              inert={!work || place !== "editing"}
              data-open={place === "editing" || undefined}
              data-waits={!work || undefined}
              className="sheet side-sheet panel-sheet"
            >
              {content}
            </Panel>
            <StepsBox
              history={work && editor.history}
              onUndo={editor.undo}
              onRedo={editor.redo}
              onGoTo={editor.goTo}
            />
            {work && place !== "editing" && <LongNote work={work} />}
            {inHand && popups && createPortal(<InHand drag={inHand} />, popups)}
            <SaveQuestion problem={problem} onKeep={keepMine} onLetGo={startAgain} />
          </Ground>
        </KeepingContext>
      </EmailColors>
    </LineSigns>
  )
}

/** The dots. Narrower than this, all of it scrolls sideways. */
export function Ground({
  dragging = false,
  children,
  ...props
}: {
  /** Something is in the hand. */
  dragging?: boolean
} & Omit<React.ComponentProps<"div">, "className">) {
  return (
    <div
      {...props}
      className={cn(
        "playground-window relative h-full min-w-275",
        dragging && "cursor-grabbing select-none [&_*]:cursor-grabbing!"
      )}
    >
      <DotPattern x={8} />
      {children}
    </div>
  )
}

/** How wide an element is, all the time */
function useWidth() {
  const [element, setElement] = useState<HTMLElement | null>(null)
  const [width, setWidth] = useState<number>()
  useEffect(() => {
    if (!element) return
    const observer = new ResizeObserver(([{ contentRect }]) => {
      // Nothing has a width on a page that isn't shown.
      if (contentRect.width) setWidth(contentRect.width)
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [element])
  return [width, setElement] as const
}
