"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"

import type { TextBarPlace } from "@/lib/editor/barPlaces"
import type { Box } from "@/lib/editor/dropPlaces"
import { usualColor } from "@/lib/editor/pageLook"
import {
  changeLook,
  cleanText,
  difference,
  keepSpaces,
  linkAround,
  type Look,
  lookBetween,
  plainText,
  replaceText,
  toggleLook,
} from "@/lib/editor/words"
import type { Color, EmailStyle, TextBlock, Words } from "@/lib/email/model"
import { renderText } from "@/lib/email/render"

import { editorCopy } from "./editorCopy"
import { TextBar } from "./textBar"
import { countTo, fillLastLine, readText, selectText, showCaret } from "./textPlaces"

type Place = { from: number; to: number }

const formats = {
  formatBold: "bold",
  formatItalic: "italic",
  formatUnderline: "underline",
  formatStrikeThrough: "struck",
} as const

type Switch = (typeof formats)[keyof typeof formats]

/**
 * Where somebody writes: the text exactly as renderText draws it, over its place
 * in the canvas. The browser never changes it by itself. Every key becomes a
 * change of the words in the model, and those are drawn again.
 */
export function Writing({
  block,
  emailStyle,
  box,
  scale = 1,
  part,
  barPlace,
  startAt,
  scroller,
  onChange,
  onColor,
  onHeight,
}: {
  block: TextBlock
  emailStyle?: EmailStyle
  /** Where the words are, in the email itself */
  box: Box
  /** How much smaller than in real the email is drawn */
  scale?: number
  /** The words with the space around them */
  part: Box
  barPlace?: TextBarPlace
  /** Where the click was, in the window. Without it, all of the text is selected. */
  startAt?: readonly [x: number, y: number]
  scroller: React.RefObject<HTMLElement | null>
  /** `key` is the same while it is one step to undo. */
  onChange: (text: Words, key?: string) => void
  /** For all of the text */
  onColor: (color: Color, stroke: string) => void
  onHeight: (height: number) => void
}) {
  const field = useRef<HTMLDivElement>(null)
  const place = useRef<Place>(undefined)
  const composing = useRef(false)
  const typed = useRef({ words: 0, end: -1 })
  const [selected, setSelected] = useState<Place>({ from: 0, to: 0 })
  /** Turned on at the caret, for what is written next */
  const [nextLook, setNextLook] = useState<Look>()
  /** What a link is about, for as long as its window is open */
  const [linked, setLinked] = useState<Place>()
  const { text } = block

  function draw() {
    const root = field.current!
    root.innerHTML = renderText(block, emailStyle)
    fillLastLine(root)
    const end = plainText(text).length
    // Shows the pale words, until something is written.
    root.toggleAttribute("data-empty", !end)
    const { from, to } = place.current ?? { from: 0, to: end }
    place.current = { from: Math.min(from, end), to: Math.min(to, end) }
    if (document.activeElement === root) {
      selectText(root, place.current.from, place.current.to)
      // The email only gets longer after this.
      requestAnimationFrame(() => scroller.current && showCaret(scroller.current))
    }
    onHeight(root.offsetHeight)
  }

  function change(next: Words, at: Place, key?: string) {
    place.current = at
    setSelected(at)
    setNextLook(undefined)
    onChange(next, key)
  }

  function write(from: number, to: number, typedText: string) {
    const added = keepSpaces(typedText, plainText(text).slice(0, from))
    const end = from + added.length
    // A new word is a new step, and so is writing somewhere else.
    const goesOn = typed.current.end === (added ? from : to)
    if (!goesOn || /\s/.test(added)) typed.current.words++
    typed.current.end = end
    const next = replaceText(text, from, to, added, nextLook)
    change(
      next,
      { from: end, to: end },
      `write ${typed.current.words} ${added ? "" : "delete"}`
    )
  }

  function switchLook(name: Switch) {
    const { from, to } = place.current ?? selected
    const usual = name === "bold" && !!block.bold
    if (from === to) {
      const look = nextLook ?? lookBetween(text, from, to)
      const on = look[name] ?? usual
      setNextLook({ ...look, [name]: !on === usual ? undefined : !on })
    } else change(toggleLook(text, from, to, name, usual), { from, to })
  }

  // Again only for another look or text, not whenever something around it changes
  const drawn = renderText(block, emailStyle)
  useLayoutEffect(() => {
    if (!composing.current) draw()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawn, box.width])

  // When it opens, and again after a click into the space around the words
  useLayoutEffect(() => {
    const root = field.current!
    const clicked = startAt && caretAt(...nearest(root, startAt))
    const count = clicked && countTo(root, ...clicked)
    const end = plainText(text).length
    place.current =
      count === undefined ? { from: 0, to: end } : { from: count, to: count }
    root.focus({ preventScroll: true })
    // Only as far as it needs, so that the bar can be seen too.
    root.scrollIntoView({ block: "nearest" })
    selectText(root, place.current.from, place.current.to)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startAt])

  // React's own onBeforeInput is something else, so these are the browser's.
  useEffect(() => {
    const root = field.current!
    const between = (range?: StaticRange | Range | null) => {
      if (!range) return place.current
      const from = countTo(root, range.startContainer, range.startOffset)
      const to = countTo(root, range.endContainer, range.endOffset)
      return from === undefined || to === undefined ? undefined : { from, to }
    }
    const input = (event: InputEvent) => {
      const { inputType } = event
      if (inputType.includes("Composition")) return
      event.preventDefault()
      const at = between(event.getTargetRanges()[0])
      if (inputType in formats) {
        return switchLook(formats[inputType as keyof typeof formats])
      }
      if (!at) return
      if (inputType === "insertParagraph" || inputType === "insertLineBreak") {
        write(at.from, at.to, "\n")
      } else if (inputType.startsWith("insert")) {
        const added = event.data ?? event.dataTransfer?.getData("text/plain")
        if (!added) return
        // A copied paragraph ends with a new line that nobody has selected.
        const pasted = inputType === "insertFromPaste"
        const text = cleanText(added)
        write(at.from, at.to, pasted ? text.replace(/\n$/, "") : text)
      } else if (inputType.startsWith("delete") && at.to > at.from) {
        write(at.from, at.to, "")
      }
    }
    // Accents and other alphabets: the browser writes, and we read it afterwards.
    const compose = () => {
      composing.current = true
      root.removeAttribute("data-empty")
    }
    const composed = () => {
      composing.current = false
      const found = difference(plainText(text), readText(root))
      if (found.from < found.to || found.text) {
        write(found.from, found.to, cleanText(found.text))
      } else draw()
    }
    const moved = () => {
      const selection = getSelection()
      if (composing.current || !selection?.rangeCount) return
      const at = between(selection.getRangeAt(0))
      if (!at || (at.from === place.current?.from && at.to === place.current.to)) return
      place.current = at
      setSelected(at)
      setNextLook(undefined)
    }
    root.addEventListener("beforeinput", input)
    root.addEventListener("compositionstart", compose)
    root.addEventListener("compositionend", composed)
    document.addEventListener("selectionchange", moved)
    return () => {
      root.removeEventListener("beforeinput", input)
      root.removeEventListener("compositionstart", compose)
      root.removeEventListener("compositionend", composed)
      document.removeEventListener("selectionchange", moved)
    }
  })

  const usual = { bold: !!block.bold }
  const look = {
    ...usual,
    ...(nextLook ?? lookBetween(text, selected.from, selected.to)),
  }
  const end = plainText(text).length

  function setColor(color: Color, stroke: string) {
    const { from, to } = place.current ?? selected
    // Without anything selected, it is about the whole text.
    if (from === to) onColor(color, stroke)
    else change(changeLook(text, from, to, { color }), { from, to }, stroke)
  }
  function openLink() {
    const at = place.current ?? selected
    const whole = linkAround(text, at.from) ?? { from: 0, to: end }
    const about = at.from === at.to ? whole : at
    place.current = about
    setSelected(about)
    setLinked(about)
  }
  function setLink(link?: string) {
    const about = linked ?? selected
    change(changeLook(text, about.from, about.to, { link }), about, "link")
  }

  return (
    <>
      <div
        className="absolute z-5"
        style={{
          left: box.left * scale,
          top: box.top * scale,
          width: box.width,
          ...(scale !== 1 && { scale, transformOrigin: "0 0" }),
        }}
        onPointerDown={(event) => event.stopPropagation()}
      >
        <div
          ref={field}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline
          aria-label={editorCopy.writing}
          onClick={(event) => event.preventDefault()}
          onDragStart={(event) => event.preventDefault()}
          className="relative scroll-my-16 cursor-text outline-none [&[data-empty]>*]:before:absolute [&[data-empty]>*]:before:inset-x-0 [&[data-empty]>*]:before:opacity-50 [&[data-empty]>*]:before:content-(--empty)"
          style={
            {
              "--empty": JSON.stringify(editorCopy.emptyText),
              whiteSpace: "pre-wrap",
              letterSpacing: "normal",
              textAlign: block.align ?? "left",
              WebkitFontSmoothing: "auto",
              colorScheme: "light",
            } as React.CSSProperties
          }
        />
      </div>
      {barPlace && (
        <TextBar
          place={barPlace}
          text={part}
          look={look}
          onLook={(name) => {
            switchLook(name)
            field.current?.focus({ preventScroll: true })
          }}
          color={look.color ?? block.color ?? emailStyle?.color ?? usualColor}
          onColor={setColor}
          link={(linked ? lookBetween(text, linked.from, linked.to) : look).link ?? ""}
          onLinkOpen={openLink}
          onLink={setLink}
          field={field}
        />
      )}
    </>
  )
}

/** The point itself, or the one in the field that is closest to it */
function nearest(field: HTMLElement, [x, y]: readonly [x: number, y: number]) {
  const { left, top, right, bottom } = field.getBoundingClientRect()
  const within = (at: number, from: number, to: number) =>
    Math.max(from + 1, Math.min(at, to - 1))
  return [within(x, left, right), within(y, top, bottom)] as const
}

/** The place in a text under a point. Browsers have two names for it. */
function caretAt(x: number, y: number): [Node, number] | undefined {
  const at = document.caretPositionFromPoint?.(x, y)
  if (at) return [at.offsetNode, at.offset]
  const range = document.caretRangeFromPoint?.(x, y)
  return range ? [range.startContainer, range.startOffset] : undefined
}
