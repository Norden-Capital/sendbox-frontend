"use client"

import { useLayoutEffect, useMemo, useRef, useState } from "react"

import type { Screen } from "@/components/emails/emailFrame"
import {
  GalleryIcon,
  MobileIcon,
  MonitorIcon,
  MouseSquareIcon,
  TextIcon,
  TopBottomGridIcon,
} from "@/components/icons/iconsax"
import { placeTextBar } from "@/lib/editor/barPlaces"
import { changePart, isEmpty, type Movable } from "@/lib/editor/change"
import { type Box, type Boxes, keepInside, scaleBox } from "@/lib/editor/dropPlaces"
import { newColumns, newSection } from "@/lib/editor/newParts"
import { markByHand } from "@/lib/editor/pageLook"
import {
  isSection,
  levels,
  type Part,
  partAt,
  type Path,
  pathFrom,
  pathText,
  startsWith,
} from "@/lib/editor/parts"
import type { Email, TextBlock } from "@/lib/email/model"
import { cn } from "@/lib/utils"

import { Beside, type BesideProps } from "./beside"
import { emptySheet, hasWordsIn, hideWords } from "./canvasPage"
import { ColumnWidths } from "./columnWidths"
import { editorCopy } from "./editorCopy"
import { iconOf } from "./elements"
import { Grip, NameBar } from "./partBars"
import { nearLine, Plus } from "./plus"
import { textBarSize } from "./textBar"
import type { CanvasHandle } from "./useCanvas"
import type { Drag, Press } from "./useDrag"
import type { Editor } from "./useEditor"
import { useView } from "./useView"
import { Writing } from "./writing"

const at = ({ left, top, width, height }: Box) => ({ left, top, width, height })

type Point = readonly [x: number, y: number]

/**
 * The email, and over it a layer that takes the mouse and shows what is pointed
 * at, what is selected and where something would land.
 */
export function Canvas({
  width,
  height,
  ...props
}: { width: number; height: number } & React.ComponentProps<typeof CanvasLayer>) {
  return (
    <div
      className={cn(
        "relative mx-auto bg-white scheme-light",
        props.screen === "phone" ? "email-phone" : "email-sheet"
      )}
      style={{ width, height }}
    >
      <iframe
        {...props.canvas.frameProps}
        title={editorCopy.canvas}
        sandbox="allow-same-origin"
        tabIndex={-1}
        aria-hidden
        className="block size-full rounded-[inherit]"
      />
      <CanvasLayer {...props} />
    </div>
  )
}

/** This far from the edge of a page, the lines around a part can be seen. In px. */
const lineRoom = 4
/** The same for a line with round ends */
const endRoom = 10
/** With less room than this beside the email, words stand on their line. In px. */
const wordRoom = 130

/**
 * What lies over the email. The email can be drawn smaller than it is: then everything
 * here is in px of the window, and only the words of the email get smaller with it.
 */
export function CanvasLayer({
  editor,
  canvas,
  scale = 1,
  page,
  beside,
  screen,
  drag,
  press,
  landing,
  onLanding,
  onPreBuilt,
  pointedAt,
  layer,
  scroller,
}: {
  editor: Editor
  canvas: CanvasHandle
  /** How much smaller than in real the email is drawn */
  scale?: number
  /** What can be seen of a page that ends close to the email. In px of this layer. */
  page?: Box
  beside?: BesideProps
  screen: Screen
  drag?: Drag
  press: Press
  /** The next thing from the panel comes in front of this section. */
  landing?: number
  onLanding: (at: number) => void
  onPreBuilt: () => void
  /** Somebody points at this part somewhere else. */
  pointedAt?: Path
  /** The layer's place in the window is where the email starts. */
  layer: React.RefObject<HTMLDivElement | null>
  scroller: React.RefObject<HTMLDivElement | null>
}) {
  const { email, selected, writing, root } = editor
  const { getPage, measureAgain } = canvas
  const boxes = useMemo(
    () =>
      scale === 1
        ? canvas.boxes
        : new Map([...canvas.boxes].map(([path, box]) => [path, scaleBox(box, scale)])),
    [canvas.boxes, scale]
  )
  const seen = (box: Box) => at(page ? keepInside(box, page, lineRoom) : box)
  const [pointedHere, setPointed] = useState<Path>()
  const pointed = pointedHere ?? pointedAt
  const [clickedAt, setClickedAt] = useState<Point>()
  /** The plus is in front of this section. */
  const [plus, setPlus] = useState<number>()
  const [adding, setAdding] = useState(false)
  const mark = useRef<HTMLDivElement>(null)

  const part = selected && partAt(email, selected)
  const box = selected && boxes.get(pathText(selected))
  const pointedBox =
    pointed &&
    !drag &&
    plus === undefined &&
    pathText(pointed) !== (selected && pathText(selected)) &&
    boxes.get(pathText(pointed))
  const plusBox =
    plus !== undefined && landing === undefined && !drag && boxes.get(`${plus}`)
  const landingBox = landing !== undefined && !drag && boxes.get(`${landing}`)

  const pointIn = (event: { clientX: number; clientY: number }): Point => {
    const start = layer.current!.getBoundingClientRect()
    return [event.clientX - start.left, event.clientY - start.top]
  }

  /** React also tells us of what happens in windows that were opened from in here. */
  const isHere = ({ currentTarget, target }: React.PointerEvent) =>
    currentTarget.contains(target as Node)

  function point(event: React.PointerEvent) {
    if (!isHere(event)) return
    // While its window is open, or somebody goes for it, the plus stays.
    if (adding || (event.target as Element).closest("[data-plus]")) return
    const here = pointIn(event)
    setPointed(partUnder(email, boxes, here, root))
    const near = email.stripes.findIndex((_, at) => {
      const top = at > 0 && boxes.get(`${at}`)?.top
      return typeof top === "number" && Math.abs(top - here[1]) < nearLine
    })
    setPlus(near < 0 || root.length ? undefined : near)
  }

  function open(path: Path, point?: Point) {
    setClickedAt(point)
    editor.select(path, { write: partAt(email, path)?.type === "text" })
  }

  const { reveal } = editor
  useLayoutEffect(() => {
    if (!reveal) return
    // The mark only gets to its new place once the email is drawn and measured.
    const later = requestAnimationFrame(() =>
      mark.current?.scrollIntoView({ block: "nearest" })
    )
    return () => cancelAnimationFrame(later)
  }, [reveal])

  // A text that isn't written in any more is shown by the email itself again.
  const isWriting = part?.type === "text" && writing
  useLayoutEffect(() => {
    const page = getPage()
    if (isWriting || !page?.head) return
    hideWords(page)
    measureAgain()
  }, [isWriting, getPage, measureAgain])
  // Also where the email stays, and only this layer goes
  useLayoutEffect(
    () => () => {
      const page = getPage()
      if (page?.head) hideWords(page)
    },
    [getPage]
  )

  /** The ends of a line have to be seen, its height stays. */
  const ends = (box: Box) => {
    if (!page) return box
    const { left, width } = keepInside(box, page, endRoom)
    return { ...box, left, width }
  }
  const room = page ? (boxes.get("0")?.left ?? 0) - page.left : Infinity
  const onLine = room + (beside?.free ?? 0) < wordRoom
  const words = {
    onLine,
    beside: room < wordRoom && !onLine ? beside : undefined,
    layer,
    scroller,
  }

  return (
    <div
      ref={layer}
      className="absolute inset-0 cursor-default touch-pan-y select-none"
      onPointerMove={point}
      onPointerLeave={() => {
        setPointed(undefined)
        if (!adding) setPlus(undefined)
      }}
      onPointerDown={(event) => {
        if (!isHere(event)) return
        const path = partUnder(email, boxes, pointIn(event), root)
        press(event, path && dragged(email, path, root), () =>
          path ? open(path, [event.clientX, event.clientY]) : editor.select()
        )
      }}
    >
      {email.stripes.length ? (
        <EmptyParts email={email} boxes={boxes} />
      ) : (
        <EmptyEmail
          box={boxes.get("")}
          scale={scale}
          over={!!drag?.place}
          onPreBuilt={onPreBuilt}
        />
      )}
      {pointedBox && (
        <div
          className="pointed-at pointer-events-none absolute"
          style={seen(pointedBox)}
        />
      )}
      {part && box && (
        <div
          ref={mark}
          className="picked pointer-events-none absolute scroll-my-16"
          // Exactly around it. Only a button has an edge of its own to be seen.
          style={seen(
            part.type === "button"
              ? { ...box, top: box.top - 4, height: box.height + 8 }
              : box
          )}
        />
      )}
      {!drag && <ColumnWidths editor={editor} boxes={boxes} />}
      <OnlyOn
        email={email}
        boxes={boxes}
        screen={screen}
        written={writing ? selected : undefined}
      />
      {part && box && selected.length > root.length && (
        <OnSelected
          key={pathText(selected)}
          part={part}
          path={selected}
          box={box}
          editor={editor}
          canvas={canvas}
          scale={scale}
          beside={beside}
          clickedAt={clickedAt}
          hidden={!!drag}
          press={press}
          layer={layer}
          scroller={scroller}
        />
      )}
      {plusBox && (
        <Plus
          below={plusBox}
          open={adding}
          onOpen={(open) => {
            setAdding(open)
            if (!open) setPlus(undefined)
          }}
          onReady={() => {
            setAdding(false)
            setPlus(undefined)
            onLanding(plus!)
          }}
          onEmpty={(shares) => {
            setAdding(false)
            setPlus(undefined)
            editor.put(newSection(newColumns(shares)), [plus!])
          }}
        />
      )}
      {landingBox && (
        <DropLine
          box={ends({ ...landingBox, top: landingBox.top - 2, height: 4 })}
          edge={landingBox.left}
          {...words}
          words={editorCopy.plus.lands}
        />
      )}
      {drag?.place &&
        (!drag.place.area ? (
          <DropLine
            box={ends(drag.place.mark)}
            edge={boxes.get("0")?.left ?? 0}
            {...words}
            words={editorCopy.drop}
          />
        ) : (
          !!email.stripes.length && (
            <div
              className="picked pointer-events-none absolute z-30 rounded-[10px]"
              style={at(drag.place.mark)}
            />
          )
        ))}
    </div>
  )
}

/** Its words stand outside the email, so that they never lie on others. */
function DropLine({
  box,
  edge,
  words,
  onLine = false,
  beside,
  layer,
  scroller,
}: {
  box: Box
  edge: number
  words: string
  /** There is no room outside. */
  onLine?: boolean
  /** The room is not on the page. */
  beside?: BesideProps
  layer: React.RefObject<HTMLElement | null>
  scroller: React.RefObject<HTMLElement | null>
}) {
  const view = useView(scroller, layer, box.width)
  const middle = "drop-word absolute top-1/2 -translate-y-1/2"
  return (
    <>
      <div className="drop-line pointer-events-none absolute z-30" style={at(box)}>
        {onLine ? (
          <span className={cn(middle, "left-1/2 -translate-x-1/2")}>{words}</span>
        ) : (
          !beside && (
            <span
              className={middle}
              style={{ right: box.width + box.left - edge + 14 }}
            >
              {words}
            </span>
          )
        )}
      </div>
      {beside && view && (
        <Beside {...beside} view={view}>
          <div className="absolute" style={at(box)}>
            <span
              className={middle}
              style={{ right: box.width + box.left - edge + 14 }}
            >
              {words}
            </span>
          </div>
        </Beside>
      )}
    </>
  )
}

/** The bars and the handle of the selected part, and the text while it is written in. */
function OnSelected({
  part,
  path,
  box,
  editor,
  canvas,
  scale,
  beside,
  clickedAt,
  hidden,
  press,
  layer,
  scroller,
}: {
  part: Part
  path: Path
  box: Box
  editor: Editor
  canvas: CanvasHandle
  scale: number
  beside?: BesideProps
  clickedAt?: Point
  hidden: boolean
  press: Press
  layer: React.RefObject<HTMLDivElement | null>
  scroller: React.RefObject<HTMLDivElement | null>
}) {
  const { email, root, writing } = editor
  const { getPage, measureAgain, words, height } = canvas
  const view = useView(scroller, layer, height * scale)
  const text = pathText(path)
  const [written, setWritten] = useState(0)
  const wordsBox = words.get(text)
  const isText = part.type === "text" && writing

  useLayoutEffect(() => {
    const page = getPage()
    if (!page || !isText) return
    hideWords(page, text, written)
    measureAgain()
  }, [isText, written, text, getPage, measureAgain])

  const textBar =
    isText && view && !hidden ? placeTextBar(box, textBarSize, view) : undefined
  const change = (name: string, by: Partial<TextBlock>, key?: string, within = 1500) =>
    editor.change(
      name,
      (email) => changePart<TextBlock>(email, path, by),
      key ? { key: `${text} ${key}`, within } : undefined
    )
  return (
    <>
      {isText && wordsBox && (
        <Writing
          block={part}
          emailStyle={email.style}
          box={wordsBox}
          scale={scale}
          part={box}
          barPlace={textBar}
          startAt={clickedAt}
          scroller={scroller}
          onHeight={setWritten}
          onChange={(text, key) =>
            change(
              editorCopy.did.wrote,
              { text },
              key,
              key?.startsWith("write") ? 1500 : Infinity
            )
          }
          onColor={(color, stroke) =>
            change(
              editorCopy.did.color,
              { color, byHand: markByHand(part, "color") },
              stroke,
              Infinity
            )
          }
        />
      )}
      {view && !hidden && (
        <>
          <NameBar
            editor={editor}
            part={part}
            path={path}
            box={box}
            view={view}
            textBar={textBar && { ...textBar, ...textBarSize }}
            covers={(place) => {
              const page = getPage()
              return !!page?.body && hasWordsIn(page, scaleBox(place, 1 / scale), text)
            }}
            beside={beside}
          />
          {part.type !== "container" && (
            <Grip
              box={box}
              view={view}
              onPointerDown={(event) => press(event, dragged(email, path, root))}
              onStep={editor.step}
            />
          )}
        </>
      )}
    </>
  )
}

/** What a press on a part takes along: the part itself, if it may move. */
function dragged(email: Email, path: Path, root: Path) {
  const part = partAt(email, path)
  if (!part || part.type === "container" || path.length <= root.length) return
  const name = editorCopy.nameOf(part)
  return {
    part: part as Movable,
    from: path,
    name,
    ...(isSection(part)
      ? { picture: { ...email, stripes: [part] } }
      : { Icon: iconOf(name) }),
  }
}

/** The block under a point, or an empty column, or else the section. */
function partUnder(email: Email, boxes: Boxes, [x, y]: Point, root: Path) {
  let found: Path | undefined
  for (const [text, box] of boxes) {
    if (!text || y < box.top || y >= box.top + box.height) continue
    const path = pathFrom(text)
    const part = partAt(email, path)
    // Beside the email there is only the color of a section, if it has one.
    const wide = part?.type === "stripe" && !!part.background
    if (!wide && (x < box.left || x >= box.left + box.width)) continue
    if (!startsWith(path, root) || path.length < (found?.length ?? 0)) continue
    if (
      path.length === levels.section ||
      path.length === levels.block ||
      (path.length === levels.column && isEmpty(part))
    ) {
      found = path
    }
  }
  return found
}

/** Nothing is there yet: what can be done now. */
function EmptyEmail({
  box,
  scale,
  over,
  onPreBuilt,
}: {
  box?: Box
  scale: number
  /** Something is held over it. */
  over: boolean
  onPreBuilt: () => void
}) {
  if (!box) return null
  const { title, text, button } = editorCopy.emptyEmail
  const { padding } = emptySheet
  return (
    <div
      className="absolute bg-white"
      style={{
        left: box.left - padding * scale,
        top: box.top - padding * scale,
        width: box.width / scale + 2 * padding,
        height: box.height / scale + 2 * padding,
        padding,
        ...(scale !== 1 && { scale, transformOrigin: "0 0" }),
      }}
    >
      <div
        className={cn(
          "drop-area flex size-full flex-col items-center justify-center text-center",
          over && "outline-3 -outline-offset-3 outline-solid"
        )}
      >
        <div aria-hidden className="mb-4 flex">
          {falling.map(({ Icon, turned }) => (
            <span
              key={turned}
              className={cn(
                "grid size-14.5 place-items-center rounded-[17px] bg-linear-to-b from-white to-[#f1f5ff] text-pick shadow-[0_0_0_1px_rgb(37_99_235/0.12),0_14px_24px_-10px_rgb(30_70_170/0.42),inset_0_-3px_5px_rgb(37_99_235/0.07)]",
                turned
              )}
            >
              <Icon className="size-6.75" />
            </span>
          ))}
        </div>
        <p className="text-[21px]/7 text-[#14316f]">{title}</p>
        <p className="mt-1.5 text-[15px]/5">{text}</p>
        <button
          type="button"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={onPreBuilt}
          className="mt-5 flex h-10.5 cursor-pointer items-center gap-2 rounded-[13px] bg-pick pr-5 pl-4 text-[15px]/5 text-white shadow-[0_8px_18px_-8px_rgb(37_99_235/0.7)] outline-offset-3 outline-pick hover:bg-[#1d4fd0] focus-visible:outline-3 [&_svg]:size-4.75"
        >
          <TopBottomGridIcon />
          {button}
        </button>
      </div>
    </div>
  )
}

/** Three blocks on their way into the email */
const falling = [
  { Icon: GalleryIcon, turned: "translate-x-1.75 translate-y-2 -rotate-10" },
  { Icon: TextIcon, turned: "z-1 -translate-y-0.75" },
  { Icon: MouseSquareIcon, turned: "-translate-x-1.75 translate-y-2 rotate-10" },
]

/** On what is pale, because it is only there on the other screen */
function OnlyOn({
  email,
  boxes,
  screen,
  written,
}: {
  email: Email
  boxes: Boxes
  screen: Screen
  /** Where somebody writes, nothing may lie on the words. */
  written?: Path
}) {
  const other = screen === "phone" ? "computer" : "phone"
  const Icon = other === "phone" ? MobileIcon : MonitorIcon
  return [...boxes].map(([text, box]) => {
    const part = text && partAt(email, pathFrom(text))
    if (!part || !("showOn" in part) || part.showOn !== other) return null
    if (written && pathText(written) === text) return null
    return (
      <span
        key={text}
        className="pointer-events-none absolute flex h-7 -translate-x-full items-center gap-1.25 rounded-[14px] bg-[#1c1b1b] pr-3 pl-2 text-[12.5px]/4 whitespace-nowrap text-white shadow-[0_0_0_1.5px_rgb(255_255_255/0.7)]"
        style={{
          left: box.left + box.width - 10,
          // In the middle of what is low
          top: box.top + Math.min(10, (box.height - 28) / 2),
        }}
      >
        <Icon className="size-4" />
        {editorCopy.showOn.only[other]}
      </span>
    )
  })
}

/** Says what belongs where there is nothing to see yet. */
function EmptyParts({ email, boxes }: { email: Email; boxes: Boxes }) {
  return [...boxes].map(([text, box]) => {
    const part = text && partAt(email, pathFrom(text))
    if (!part) return null
    const empty =
      (part.type === "container" && isEmpty(part)) ||
      ((part.type === "image" || part.type === "video") && !part.src) ||
      (part.type === "social" && !part.networks.length) ||
      (part.type === "menu" && !part.items.length) ||
      (part.type === "html" && !part.html.trim())
    if (!empty) return null
    const name = editorCopy.empty[part.type]
    const Icon = part.type !== "container" && iconOf(editorCopy.nameOf(part))
    return (
      <span
        key={text}
        className="drop-area pointer-events-none absolute flex items-center justify-center gap-2 overflow-hidden text-sm/5"
        style={at(box)}
      >
        {Icon && <Icon className="size-5" />}
        {name}
      </span>
    )
  })
}
