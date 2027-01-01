"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"

import { movement } from "@/components/builder/room"
import { Scroller } from "@/components/builder/scroller"
import { LockIcon } from "@/components/icons/iconsax"
import { placesOf, type Spot } from "@/lib/email/checks"
import { type Email, emailWidth } from "@/lib/email/model"
import { safeColor } from "@/lib/email/safe"
import { useLatest } from "@/lib/useLatest"
import { cn } from "@/lib/utils"

import { EmailFrame } from "./emailFrame"
import { emailsCopy } from "./emailsCopy"
import { type Device, widthOn } from "./previewDevices"

const copy = emailsCopy.preview

/** In px: the bar at the top of the window */
const barHeight = 38
/** How high an email is until that is known */
const usualHeight = 900

/** What a check has found, and which of it to go to */
export type Found = {
  spots: Spot[]
  at: number
  /** Another one each time somebody wants to be brought there */
  wish: number
}

type Room = { width: number; height: number }

/**
 * The window of a browser with the email in it, as wide as on the device. Where there
 * isn't room for that, all of it is smaller, and the size still says how big it is for
 * the email.
 */
export function PreviewBrowser({
  id,
  name,
  email,
  device,
  found,
  view,
}: {
  /** Another one starts at its top again. */
  id: string
  name: string
  email: Email
  device: Device
  found?: Found
  /** What scrolls */
  view: React.RefObject<HTMLDivElement | null>
}) {
  const [room, setRoom] = useRoom()
  const [way, setWay] = useState({ device, from: device, moving: false })
  if (way.device !== device) setWay({ device, from: way.device, moving: true })
  useEffect(() => {
    if (!way.moving) return
    const timer = setTimeout(
      () => setWay((now) => ({ ...now, moving: false })),
      movement
    )
    return () => clearTimeout(timer)
  }, [way])

  const width = room && widthOn(device, room.width)
  const scale = room && width ? Math.min(1, room.width / width) : 1
  return (
    <div ref={setRoom} className="absolute inset-x-6 inset-y-4">
      <div
        className={cn("browser-window", way.moving && "browser-moving")}
        style={
          {
            "--width": width && `${width * scale}px`,
            "--email": Math.min(width ?? emailWidth, emailWidth) * scale,
          } as React.CSSProperties
        }
      >
        <div
          className="grid shrink-0 grid-cols-[1fr_minmax(0,44%)_1fr] items-center gap-3 bg-(--browser-bar) px-3.5"
          style={{ height: barHeight }}
        >
          <span aria-hidden className="flex gap-1.75 *:size-3 *:rounded-full">
            <span className="bg-[#f2635b]" />
            <span className="bg-[#f3b73e]" />
            <span className="bg-[#42bf5b]" />
          </span>
          <p
            aria-hidden
            className="flex h-6 items-center justify-center gap-1.5 rounded-[7px] bg-(--browser-field) px-2.5 text-[13px]/5"
          >
            <LockIcon className="size-3.25 shrink-0" />
            <span className="truncate">{name}</span>
          </p>
          {room && width && (
            <p className="text-right text-[13px]/5 whitespace-nowrap text-muted-foreground tabular-nums">
              <span className="sr-only">{copy.size}</span>
              {copy.sizeOf(
                Math.round(width),
                Math.round((room.height - barHeight) / scale)
              )}
            </p>
          )}
        </div>
        <div
          className="relative min-h-0 flex-1"
          style={{ background: safeColor(email.background) ?? "#ffffff" }}
        >
          <Scroller ref={view} label={copy.email}>
            {room && (
              <Page
                key={id}
                email={email}
                name={name}
                wide={widthOn("desktop", room.width)}
                scale={scale}
                isPhone={device === "mobile"}
                wasPhone={way.from === "mobile"}
                moving={way.moving}
                found={found}
                view={view}
              />
            )}
          </Scroller>
        </div>
      </div>
    </div>
  )
}

/** How much room there is for the window, all the time */
function useRoom() {
  const [element, setElement] = useState<HTMLElement | null>(null)
  const [room, setRoom] = useState<Room>()
  useEffect(() => {
    if (!element) return
    const observer = new ResizeObserver(([{ contentRect }]) => {
      const { width, height } = contentRect
      // Nothing has a size on a page that isn't shown.
      if (width) setRoom({ width, height })
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [element])
  return [room, setElement] as const
}

/**
 * The email twice: as it is on a computer, where a tablet shows the middle of it, and as
 * it is on a phone. One is seen, and appears over the other on the way to its device.
 */
function Page({
  email,
  name,
  wide,
  scale,
  isPhone,
  wasPhone,
  moving,
  found,
  view,
}: {
  email: Email
  name: string
  /** In px: how wide the page on a computer is */
  wide: number
  scale: number
  isPhone: boolean
  /** On the device before */
  wasPhone: boolean
  moving: boolean
  found?: Found
  view: React.RefObject<HTMLDivElement | null>
}) {
  const content = useStaysThere(view, moving)
  const [heights, setHeights] = useState<{ wide?: number; phone?: number }>({})
  // The other one waits until this one has its pictures: it asks for the same.
  const [first] = useState(isPhone)
  const [hasBoth, setBoth] = useState(false)
  const [own, other] = isPhone
    ? [heights.phone, heights.wide]
    : [heights.wide, heights.phone]

  /** The last wish that was fulfilled */
  const done = useRef(0)
  const goTo = useLatest(({ top, height }: DOMRect) => {
    const scroller = view.current
    if (!scroller || !found || done.current === found.wish) return
    done.current = found.wish
    scroller.scrollTo({
      top: (top + height / 2) * scale - scroller.clientHeight / 2,
      behavior: wantsCalm() ? "auto" : "smooth",
    })
  })

  function layer(phone: boolean) {
    const seen = phone === isPhone
    if (!seen && phone !== first && !hasBoth) return null
    const changes = moving && isPhone !== wasPhone
    const which = phone ? "phone" : "wide"
    return (
      <div
        className="browser-layer"
        data-comes={(seen && changes) || undefined}
        data-hidden={(!seen && !changes) || undefined}
        style={{ background: safeColor(email.background) ?? "#ffffff" }}
      >
        <Version
          email={email}
          name={name}
          width={phone ? phoneWidth : wide}
          height={heights[which]}
          onHeight={(height) => setHeights((old) => ({ ...old, [which]: height }))}
          onComplete={() => setBoth(true)}
        >
          {(frame) =>
            found &&
            seen &&
            !moving && <Marks frame={frame} found={found} onCurrent={goTo} />
          }
        </Version>
      </div>
    )
  }
  return (
    <div
      ref={content}
      className="browser-page"
      style={{ "--page": (own ?? other ?? usualHeight) * scale } as React.CSSProperties}
    >
      {layer(false)}
      {layer(true)}
    </div>
  )
}

const phoneWidth = widthOn("mobile", 0)
const wantsCalm = () => matchMedia("(prefers-reduced-motion: reduce)").matches

/** The email in one width. All of it is there, so that nothing in it has to scroll. */
function Version({
  email,
  name,
  width,
  height = usualHeight,
  onHeight,
  onComplete,
  children,
}: {
  email: Email
  name: string
  /** In px */
  width: number
  /** Unknown until it is there */
  height?: number
  onHeight: (height: number) => void
  onComplete: () => void
  /** What lies over it */
  children: (frame: HTMLIFrameElement) => React.ReactNode
}) {
  const [frame, setFrame] = useState<HTMLIFrameElement | null>(null)
  const [isThere, setThere] = useState(false)
  // Slow pictures: what is there already is better than nothing.
  useEffect(() => {
    const timer = setTimeout(() => setThere(true), 1500)
    return () => clearTimeout(timer)
  }, [])
  return (
    <div
      className={cn(
        "browser-email transition-opacity duration-150 motion-reduce:transition-none",
        !isThere && "opacity-[0.01]"
      )}
      style={
        {
          "--own": Math.min(width, emailWidth),
          width,
          height,
        } as React.CSSProperties
      }
    >
      <EmailFrame
        ref={setFrame}
        marks
        email={email}
        title={name}
        screen={width}
        scale="1"
        height={height}
        onHeight={(height) => {
          onHeight(height)
          setThere(true)
        }}
        onComplete={onComplete}
      />
      {isThere && frame && children(frame)}
    </div>
  )
}

/** Lines around what was found, at their places in the email. */
function Marks({
  frame,
  found,
  onCurrent,
}: {
  frame: HTMLIFrameElement
  found: Found
  /** Where the one to go to is */
  onCurrent: (place: DOMRect) => void
}) {
  const { spots, at, wish } = found
  const [places, setPlaces] = useState<DOMRect[][]>([])
  useEffect(() => {
    const page = frame.contentDocument
    const table = page?.body?.firstElementChild
    if (!page || !table) return
    // Says how big it is at once, and again when a picture or the window changes it.
    const observer = new ResizeObserver(() => {
      const places = spots.map((spot) => placesOf(spot, page))
      setPlaces(places)
      if (places[at]?.length) onCurrent(places[at][0])
    })
    observer.observe(table)
    return () => observer.disconnect()
  }, [frame, spots, at, wish, onCurrent])
  return places.map((boxes, index) =>
    boxes.map(({ left, top, width, height }, line) => (
      <span
        // The one to go to says so again each time.
        key={`${index} ${line} ${index === at ? wish : ""}`}
        aria-hidden
        data-current={index === at || undefined}
        className="found"
        style={{
          left: left - around,
          top: top - around,
          width: width + 2 * around,
          height: height + 2 * around,
        }}
      />
    ))
  )
}

/** From what was found to the line, in px */
const around = 2

/**
 * On the way to another device, its page gets higher or lower. What is seen stays about
 * the same: the top stays the top, the end the end, and the middle the middle.
 */
function useStaysThere(view: React.RefObject<HTMLDivElement | null>, moving: boolean) {
  const content = useRef<HTMLDivElement>(null)
  const isMoving = useRef(false)
  /** How far down it is: from 0 to 1 */
  const part = useRef(0)
  const stay = useLatest(() => {
    const scroller = view.current
    if (!scroller || !isMoving.current) return
    const way = scroller.scrollHeight - scroller.clientHeight
    scroller.scrollTo({ top: part.current * way, behavior: "instant" })
  })
  useLayoutEffect(() => {
    isMoving.current = moving
    stay()
  }, [moving, stay])
  useEffect(() => {
    const scroller = view.current!
    const note = () => {
      const way = scroller.scrollHeight - scroller.clientHeight
      if (!isMoving.current) part.current = way > 0 ? scroller.scrollTop / way : 0
    }
    const observer = new ResizeObserver(() => stay())
    observer.observe(content.current!)
    scroller.addEventListener("scroll", note, { passive: true })
    return () => {
      observer.disconnect()
      scroller.removeEventListener("scroll", note)
    }
  }, [view, stay])
  return content
}
