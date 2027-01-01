"use client"

import { useDeferredValue, useEffect, useLayoutEffect, useRef, useState } from "react"

import { type CanvasHandle, useCanvas } from "@/components/editor/useCanvas"
import { previewSandbox } from "@/lib/email/preview"
import { type Email, emailWidth } from "@/lib/email/model"
import { safeColor } from "@/lib/email/safe"
import { useLatest } from "@/lib/useLatest"
import { cn } from "@/lib/utils"

import { builderCopy } from "./builderCopy"
import { Editing, type EditingProps } from "./editing"
import { linesHeight, MailLines } from "./mailLines"
import {
  besideEdge,
  innerInCss,
  layOf,
  middleInCss,
  movement,
  type Place,
  roomInCss,
} from "./room"
import { Scroller } from "./scroller"

/** How high the email is until it is there: to below the end of most windows. */
const usualHeight = 1600
/**
 * In px. An email that isn't in the middle of its page still has to reach both edges: the
 * color of a section is as wide as the page. On a phone, the email is always there.
 */
const spare = 200
/** Of the page while there is no email: a light grey, as around most of them */
const emptyColor = "#e9ebef"

/** The email, drawn for one width */
type Version = {
  /** In px. Without one, it is as wide as the window. */
  width?: number
  /** As people get it, and not as it is edited */
  sent: boolean
  /** Unknown until the email is there. Its pictures can come later and change it. */
  height?: number
  /** The one with the highest is seen, the others lie under it. */
  turn: number
  /** Whether it appears over another one. Alone, it changes itself. */
  fades?: boolean
}

/**
 * The page as its reader sees it, lying on the ground of the builder: in the color of
 * the email, as wide as the reader's screen, and as high as the window. The email scrolls
 * in it. It is in its real size, or smaller where there isn't room for that. What is
 * there can be seen at once. Only a change is animated, so nothing can stay hidden.
 *
 * For another width it moves there, and the email changes on the way: another version
 * of it, already there and hidden until now, is drawn for the new width once and
 * appears over the old one. Both are scaled so that the email itself is equally wide
 * in them. With three, there is a free one even when the next change comes too early.
 *
 * As it is received, the lines of a mail program stand above the email and scroll with
 * it. They lie at the top, and the email slides down from them.
 */
export function Sheet({
  email,
  name,
  width,
  window,
  place,
  received,
  likely,
  editing,
}: {
  /** Until it is there, the page is empty. */
  email: Email | undefined
  name: string
  /** In px of the reader's screen. Without one, it takes all the room. */
  width?: number
  /** How wide the window of the builder is. Unknown until it was measured. */
  window?: number
  /** Where it lies in there. With the panels, it can be edited. */
  place: Place
  /** With the lines of a mail program above it */
  received: boolean
  /** The two widths that may come first: they are drawn before that. */
  likely: readonly [number?, number?]
  editing: EditingProps
}) {
  const sent = place !== "editing"
  const [beside, setBeside] = useState<HTMLElement | null>(null)
  const [versions, setVersions] = useState<Version[]>([{ width, sent, turn: 0 }])
  const [seen, last] = versions.toSorted((a, b) => b.turn - a.turn)
  const { scroller } = editing
  const { sheet, content, moving } = useMovement(
    `${seen.turn} ${place}`,
    received,
    scroller
  )
  if (seen.width !== width || seen.sent !== sent) {
    // One that is like this already, if nothing of it can be seen
    const fits = moving
      ? undefined
      : versions.find((each) => each.width === width && each.sent === sent)
    const next = fits ?? versions.reduce((a, b) => (b.turn < a.turn ? b : a))
    // Before the others are there, the only one changes itself.
    const free = versions.every(({ height }) => height) ? next : seen
    setVersions(
      versions.map((each) =>
        each === free
          ? { ...each, width, sent, turn: seen.turn + 1, fades: free !== seen }
          : each
      )
    )
  }
  const [isComplete, setComplete] = useState(false)
  const [one, other] = likely
  const addOthers = useLatest(() =>
    setVersions(([first]) => [
      first,
      { width: one, sent, turn: -1 },
      { width: other, sent, turn: -2 },
    ])
  )
  useEffect(() => {
    // Not before the first one has all its pictures: they would ask for them too. Until
    // then it changes itself.
    if (!isComplete) return
    const timer = setTimeout(addOthers, 300)
    return () => clearTimeout(timer)
  }, [isComplete, addOthers])

  const lay = window ? layOf(place, window, width) : undefined
  const scale = lay?.scale ?? 1
  const inner = lay ? `${lay.inner}px` : innerInCss(place)
  const middle = middleInCss(place, lay?.shift)
  const color = email ? (safeColor(email.background) ?? "#ffffff") : emptyColor
  return (
    <>
      <main
        ref={sheet}
        className={cn("sheet preview-sheet", moving && "sheet-moving")}
        data-received={received || undefined}
        style={
          {
            background: color,
            "--width": width ? `${width * scale}px` : roomInCss(place),
            "--middle": middle,
            "--inner": inner,
            "--page": (seen.height ?? usualHeight) * scale,
            "--email": inEmail(width) * scale,
            "--shrink": scale,
            "--lines": linesHeight,
          } as React.CSSProperties
        }
        // Beside and below the email, there is nothing to select.
        onPointerDown={({ currentTarget, target }) => {
          if (sent || !currentTarget.contains(target as Node)) return
          if (!(target as Element).closest(".sheet-marks, .scroller-bar")) {
            editing.editor.select()
          }
        }}
      >
        <Scroller ref={scroller} label={builderCopy.email} still={!email}>
          <div ref={content} className="sheet-content">
            {!seen.height && <div className="sheet-empty" />}
            <MailLines subject={name} />
            {email &&
              versions.map((version, index) => (
                <Layer
                  key={index}
                  turn={version.turn}
                  seen={version === seen}
                  fades={version.fades}
                  // Before that, it lets the empty page through.
                  color={version.height ? color : undefined}
                >
                  <Page
                    email={email}
                    name={name}
                    version={version}
                    window={window}
                    isSeen={version === seen}
                    onComplete={() => setComplete(true)}
                    onHeight={(height) =>
                      setVersions((all) =>
                        all[index].height === height
                          ? all
                          : all.map((each, i) =>
                              i === index ? { ...each, height } : each
                            )
                      )
                    }
                  >
                    {(canvas) =>
                      !version.sent &&
                      !!lay &&
                      !!window &&
                      !!version.height &&
                      (version === seen ? !moving : version === last && moving) && (
                        <Editing
                          {...editing}
                          canvas={canvas}
                          width={drawnWidth(version.width, window)}
                          lay={lay}
                          beside={{
                            room: beside,
                            free: (window - lay.page) / 2 + lay.shift - besideEdge,
                          }}
                          off={version !== seen}
                        />
                      )
                    }
                  </Page>
                </Layer>
              ))}
          </div>
        </Scroller>
      </main>
      <div
        ref={setBeside}
        className="sheet-beside"
        style={{ left: `calc(${middle} + ${inner})` }}
      />
    </>
  )
}

/** How wide the email itself is on a screen */
const inEmail = (screen = emailWidth) => Math.min(screen, emailWidth)

/** How wide the page is that the email is drawn on, in px */
const drawnWidth = (width: number | undefined, window: number) =>
  width && width <= emailWidth ? width : (width ?? window) + spare

/**
 * The email itself. It is changed in place, and never loaded again: so nothing blinks.
 * The one that is seen comes first, and the others follow when there is time.
 */
function Page({
  email,
  name,
  version: { width, sent, height = usualHeight },
  window = 0,
  isSeen,
  onHeight,
  onComplete,
  children,
}: {
  email: Email
  name: string
  version: Version
  window?: number
  isSeen: boolean
  onHeight: (height: number) => void
  /** All its pictures are there, or won't come. */
  onComplete: () => void
  /** What lies over it */
  children: (canvas: CanvasHandle) => React.ReactNode
}) {
  const later = useDeferredValue(email)
  const canvas = useCanvas(isSeen ? email : later, drawnWidth(width, window), {
    sent,
  })
  const { getPage, measureAgain, frameProps } = canvas

  const tell = useLatest(onHeight)
  useLayoutEffect(() => {
    // Nothing has a height on a page that isn't shown.
    if (canvas.height) tell(Math.ceil(canvas.height))
  }, [canvas.height, tell])

  // It can be there before we listen, as it may come with the page from the server.
  const complete = useLatest(onComplete)
  const isThere = canvas.height > 0
  useEffect(() => {
    const page = getPage()
    if (!isThere || !page?.body) return
    if (page.readyState === "complete") complete()
    // For what comes later, like the letters of a font
    const observer = new ResizeObserver(() => measureAgain())
    observer.observe(page.body)
    return () => observer.disconnect()
  }, [isThere, getPage, measureAgain, complete])

  return (
    <>
      <div
        className="sheet-email"
        style={{
          // Of the whole window, also with the HTML beside it: what is too much on both
          // sides is cut off. So it isn't laid out again while the sheet moves.
          width: width ? drawnWidth(width, window) : `calc(100cqw + ${spare}px)`,
          height,
          scale: `calc(var(--email) / ${inEmail(width)})`,
        }}
      >
        <iframe
          {...frameProps}
          title={name}
          sandbox={previewSandbox}
          tabIndex={-1}
          aria-hidden
          onLoad={() => {
            frameProps.onLoad()
            complete()
          }}
          className="pointer-events-none size-full scheme-light"
        />
      </div>
      {children(canvas)}
    </>
  )
}

/** One version, on a page of its own. It appears over the others when its turn comes. */
function Layer({
  turn,
  seen,
  fades,
  color,
  children,
}: {
  turn: number
  seen: boolean
  fades?: boolean
  color?: string
  children: React.ReactNode
}) {
  const layer = useRef<HTMLDivElement>(null)
  const appear = useLatest(() => {
    if (!fades || wantsCalm()) return
    const fade = layer.current?.animate(
      { opacity: [0, 1] },
      // Short, in the middle of the way: meanwhile there are two texts.
      { duration: 240, delay: 70, easing: "ease-in-out", fill: "backwards" }
    )
    return () => fade?.cancel()
  })
  useLayoutEffect(() => (turn < 1 ? undefined : appear()), [turn, appear])
  return (
    <div
      ref={layer}
      className={cn("sheet-layer", !seen && "sheet-under")}
      style={{ zIndex: turn, background: color }}
    >
      {children}
    </div>
  )
}

const wantsCalm = () => matchMedia("(prefers-reduced-motion: reduce)").matches

/**
 * Whether the sheet is on its way to another size or place, since the last change of
 * what `place` says. Meanwhile what is seen of the email stays where it is in the sheet,
 * also far down. So it does while the lines above it open or close, unless they can be
 * seen themselves.
 */
function useMovement(
  place: string,
  received: boolean,
  /** What scrolls */
  view: React.RefObject<HTMLDivElement | null>
) {
  const sheet = useRef<HTMLElement>(null)
  /** What is in it: as high as the lines and the email */
  const content = useRef<HTMLDivElement>(null)
  const [arrived, setArrived] = useState(place)
  /** The spot of the email that stays: from 0, its top, to 1, its end */
  const spot = useRef(0)
  const isMoving = useRef(false)
  /** Whether the lines are above what can be seen */
  const isPast = useRef(false)
  const last = useRef({ page: 0, lines: 0, opened: 0, top: 0 })

  /** Not while the height changes: then the browser may have scrolled already. */
  const noteTop = useLatest(() => {
    const { page, lines } = last.current
    const now = content.current!.getBoundingClientRect().height
    if (Math.abs(now - page - lines) < 0.5) last.current.top = view.current!.scrollTop
  })
  const look = useLatest(() => {
    const shrink = Number(
      getComputedStyle(content.current!).getPropertyValue("--shrink")
    )
    noteTop()
    isPast.current = last.current.top >= linesHeight * shrink
  })
  const start = useLatest(() => {
    if (isMoving.current) return
    look()
    isMoving.current = true
    // At the top it is the top, at the end the end, and in between what is there.
    const { scrollTop, scrollHeight, clientHeight } = view.current!
    const way = scrollHeight - clientHeight
    const down = scrollTop + (way && scrollTop / way) * clientHeight
    const { page, lines } = last.current
    spot.current = Math.min(1, Math.max(0, (down - lines) / (page || 1)))
    content.current!.style.setProperty("--spot", String(spot.current))
  })
  useLayoutEffect(() => {
    if (place === arrived) return
    start()
    // Who wants no movement gets a short fade.
    if (wantsCalm()) sheet.current!.animate({ opacity: [0, 1] }, 150)
    const timer = setTimeout(() => {
      isMoving.current = false
      content.current?.style.removeProperty("--spot")
      setArrived(place)
    }, movement)
    return () => clearTimeout(timer)
  }, [place, arrived, start])
  useLayoutEffect(() => look(), [received, look])

  useEffect(() => {
    const scroller = view.current!
    const own = getComputedStyle(content.current!)
    /** Less than a pixel, for the next time */
    let rest = 0
    const observer = new ResizeObserver(([{ contentRect }]) => {
      const before = last.current
      const opened = Number(own.getPropertyValue("--opened"))
      const lines = opened * linesHeight * Number(own.getPropertyValue("--shrink"))
      const page = contentRect.height - lines
      if (isMoving.current) rest += (page - before.page) * spot.current
      if (isPast.current && (isMoving.current || opened !== before.opened)) {
        rest += lines - before.lines
      }
      const whole = Math.round(rest)
      rest -= whole
      const { scrollTop, clientHeight, scrollHeight } = scroller
      // At its end, a page that gets shorter has already been moved by the browser.
      const isAtEnd = scrollTop + clientHeight >= scrollHeight - 1
      const top = isAtEnd ? Math.max(before.top, scrollTop) : scrollTop
      if (whole) scroller.scrollTop = top + whole
      last.current = { page, lines, opened, top: scroller.scrollTop }
    })
    observer.observe(content.current!)
    scroller.addEventListener("scroll", noteTop, { passive: true })
    return () => {
      observer.disconnect()
      scroller.removeEventListener("scroll", noteTop)
    }
  }, [noteTop, view])
  return { sheet, content, moving: place !== arrived }
}
