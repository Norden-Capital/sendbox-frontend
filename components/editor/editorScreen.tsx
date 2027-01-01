"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { dialogButton } from "@/components/app/dialog"
import { useFrame } from "@/components/app/frameContext"
import { PageHeading } from "@/components/app/pageHeading"
import { problemText } from "@/components/app/problems"
import { type Screen, screens } from "@/components/emails/emailFrame"
import { EmailPreview } from "@/components/emails/emailPreview"
import { useSavedPlace } from "@/components/emails/savedPlace"
import type { ApiError } from "@/lib/apiResult"
import { longestName } from "@/lib/designs"
import { colorsIn } from "@/lib/editor/colors"
import type { Path } from "@/lib/editor/parts"
import { exportEmail, gmailCutsAt } from "@/lib/email/export"
import type { Email } from "@/lib/email/model"
import { useLatest } from "@/lib/useLatest"

import { Canvas } from "./canvas"
import { editorCopy as copy } from "./editorCopy"
import { EmailColors } from "./fields/colorField"
import { HistoryList } from "./historyList"
import { InHand } from "./inHand"
import { type Opened, openDesign } from "./openDesign"
import { Panel } from "./panel"
import { SaveQuestion } from "./saveStatus"
import { Steps, TopBar } from "./topBar"
import { useCanvas } from "./useCanvas"
import { useEditor } from "./useEditor"
import { KeepingContext } from "./useKept"
import { useKeys } from "./useKeys"
import { useParts } from "./useParts"
import { useSaving } from "./useSaving"
import { useTabName } from "./useTabName"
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
  const savedPlace = useSavedPlace()
  const words = copy.open
  // 400: the address has something that can't be an email.
  const gone = error.status === 404 || error.status === 400
  const button = `mt-4 ${dialogButton("strong")}`
  return (
    <div className="flex h-full flex-col items-center justify-center pb-20 text-center">
      <h1 className="text-[17px]/6 text-ink">{gone ? words.gone : words.problem}</h1>
      <p className="mt-1">{gone ? words.goneText : problemText(error)}</p>
      {gone ? (
        <Link href={savedPlace} className={button}>
          {words.back}
        </Link>
      ) : (
        <>
          <button type="button" onClick={onOpenAgain} className={button}>
            {words.again}
          </button>
          <Link href={savedPlace} className={`mt-2 ${dialogButton("quiet")}`}>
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
  const own = useEditor(opened.work.email, root)
  const { email } = own
  const { state, saved, problem, saveNow, saveAsNew, drop } = useSaving(opened, {
    name,
    email,
  })
  const router = useRouter()
  const savedPlace = useSavedPlace(saved && { folderId: opened.folderId })
  // A new email keeps the name of the page until it is saved.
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

  const { editor, tab, setTab, drag, keeping, letGo, onCanvas, content } = useParts(
    own,
    {
      scroller,
      layer,
      getBoxes: () => canvas.boxes,
    }
  )
  const getColors = useLatest(() => colorsIn(email, 16))
  const [previewing, setPreviewing] = useState(false)
  useKeys(editor, saveNow, { off: previewing, letGo })

  const stepsBar = useRef<HTMLDivElement>(null)

  function keepMine() {
    const mine =
      problem?.error.status === 404
        ? name
        : copy.save.mine(name.slice(0, longestName - 10))
    setName(mine)
    saveAsNew({ name: mine, email })
  }
  function startAgain() {
    drop()
    if (problem?.error.status === 404) router.push(savedPlace)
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
            closesTo={savedPlace}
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
                  {...onCanvas}
                  canvas={canvas}
                  screen={screen}
                  width={width}
                  height={height}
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
              {content}
            </Panel>
          </div>
          <SaveQuestion problem={problem} onKeep={keepMine} onLetGo={startAgain} />
          {drag && <InHand drag={drag} />}
          {previewing && (
            <Preview email={email} name={name} onClose={() => setPreviewing(false)} />
          )}
        </div>
      </KeepingContext>
    </EmailColors>
  )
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
