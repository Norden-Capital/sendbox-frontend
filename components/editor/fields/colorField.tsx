"use client"

import { Popover } from "@base-ui/react/popover"
import { createContext, useContext, useId, useRef, useState } from "react"

import { useFrame } from "@/components/app/frameContext"
import { fromHsv, type Hsv, toHsv, typedColor } from "@/lib/editor/colors"
import type { Color } from "@/lib/email/model"
import { cn } from "@/lib/utils"

import { editorCopy } from "../editorCopy"
import { field, input, Row, Wedge } from "./rows"

const copy = editorCopy.colors

/** Asked each time a color window opens. */
export const EmailColors = createContext<() => Color[]>(() => [])

const ready: Color[] = [
  "#ffffff",
  "#f4f3f1",
  "#dcd8d4",
  "#9b9aa3",
  "#565b6c",
  "#343a52",
  "#1c2030",
  "#000000",
  "#b3263a",
  "#f08a4b",
  "#ffd84d",
  "#6fbfa3",
  "#0f766e",
  "#4b7bfa",
  "#7a5bd0",
  "#e7a4c0",
]

/** `stroke` is the same while somebody moves over the colors: that is one step. */
export type OnColor = (color: Color, stroke: string) => void

type Colors = {
  value: Color | undefined
  onChange: OnColor
  /** Where "no color" is possible */
  onNone?: () => void
}

const swatch =
  "rounded-[7px] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.28),0_0_0_1px_color-mix(in_srgb,transparent,rgb(255_255_255/0.35)_var(--dark))]"

/** Shows where there is no color. */
const crossed =
  "bg-[linear-gradient(135deg,transparent_46%,#d0463c_46%,#d0463c_54%,transparent_54%),linear-gradient(#fff,#fff)]"

export function Swatch({ color, className }: { color?: Color; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("block size-5.5 shrink-0", swatch, !color && crossed, className)}
      style={{ backgroundColor: color }}
    />
  )
}

export function ColorRow({
  label,
  onBack,
  onOpen,
  ...colors
}: Colors & {
  label: string
  onBack?: () => void
  /** Before anything changes */
  onOpen?: () => void
}) {
  return (
    <Row label={label} onBack={onBack}>
      <ColorWindow
        {...colors}
        label={label}
        onOpen={onOpen}
        trigger={
          <Popover.Trigger
            aria-label={`${label}: ${colors.value ?? copy.none}`}
            className={cn(
              field,
              "set-cell shrink-0 cursor-pointer pr-2.5 pl-3 shadow-none outline-offset-1 outline-ring hover:bg-(--quiet-hover) focus-visible:outline-2 data-popup-open:bg-(--quiet-hover)"
            )}
          >
            <Swatch color={colors.value} />
            <span className="uppercase tabular-nums">
              {colors.value ?? <span className="normal-case">{copy.none}</span>}
            </span>
          </Popover.Trigger>
        }
      />
    </Row>
  )
}

/** The colors of the email first, then ready ones, then any other. */
export function ColorWindow({
  label,
  trigger,
  onOpen,
  keepFocus,
  ...colors
}: Colors & {
  label: string
  trigger: React.ReactNode
  onOpen?: () => void
  /** The keyboard stays where it is, in a text that somebody writes. */
  keepFocus?: boolean
}) {
  const { popups } = useFrame()
  return (
    <Popover.Root onOpenChange={(open) => open && onOpen?.()}>
      {trigger}
      <Popover.Portal container={popups}>
        <Popover.Positioner
          sideOffset={6}
          align="end"
          collisionPadding={8}
          className="z-50"
        >
          <Popover.Popup
            aria-label={label}
            initialFocus={keepFocus ? false : undefined}
            finalFocus={keepFocus ? false : undefined}
            className="flyout w-63.5 p-3.5"
          >
            <Palette {...colors} />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}

function Palette({ value, onChange, onNone }: Colors) {
  const inEmail = useContext(EmailColors)
  const [used] = useState(inEmail)
  const [free, setFree] = useState(false)
  const id = useId()
  const strokes = useRef(0)
  const newStroke = () => `${id} ${++strokes.current}`
  const list = (name: string, colors: Color[]) =>
    !!colors.length && (
      <>
        <p className="mb-2 text-xs/4 text-muted-foreground">{name}</p>
        <div role="group" aria-label={name} className="mb-3.5 grid grid-cols-8 gap-1.5">
          {colors.map((color) => (
            <button
              key={color}
              type="button"
              aria-label={color}
              aria-pressed={color === value}
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => onChange(color, newStroke())}
              className={cn(
                "size-5.75 cursor-pointer outline-offset-2 outline-ring focus-visible:outline-2 aria-pressed:outline-2 aria-pressed:outline-ink",
                swatch
              )}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </>
    )
  return (
    <>
      {list(copy.inEmail, used)}
      {list(copy.ready, ready)}
      {onNone && (
        <button
          type="button"
          aria-pressed={!value}
          onPointerDown={(event) => event.preventDefault()}
          onClick={onNone}
          className={cn(own, "mb-2")}
        >
          <Swatch />
          <span className="flex-1 text-left">{copy.noColor}</span>
        </button>
      )}
      <button
        type="button"
        aria-expanded={free}
        onPointerDown={(event) => event.preventDefault()}
        onClick={() => setFree(!free)}
        className={own}
      >
        <span
          aria-hidden
          className="size-5.75 rounded-[7px] bg-[conic-gradient(#f43,#fc3,#4c5,#2bd,#45f,#c4d,#f43)] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.2)]"
        />
        <span className="flex-1 text-left">{copy.own}</span>
        <Wedge className={free ? "rotate-90" : undefined} />
      </button>
      {free && (
        <AnyColor
          value={value ?? "#ffffff"}
          onChange={onChange}
          newStroke={newStroke}
        />
      )}
    </>
  )
}

const own =
  "flex h-10 w-full cursor-pointer items-center gap-2.25 rounded-[11px] bg-well pr-2.75 pl-2.25 text-[13.5px]/5 text-ink outline-offset-1 outline-ring hover:bg-(--quiet-hover) focus-visible:outline-2"

function AnyColor({
  value,
  onChange,
  newStroke,
}: {
  value: Color
  onChange: OnColor
  newStroke: () => string
}) {
  const [hsv, setHsv] = useState(() => toHsv(value))
  const [typed, setTyped] = useState<string>()
  const stroke = useRef("")
  // Grey has no hue, so ours is kept as long as it gives the same color.
  const now = fromHsv(hsv) === value ? hsv : toHsv(value)
  const set = (next: Partial<Hsv>) => {
    const all = { ...now, ...next }
    setHsv(all)
    setTyped(undefined)
    const color = fromHsv(all)
    if (color !== value) onChange(color, stroke.current || newStroke())
  }
  const point = (event: React.PointerEvent<HTMLElement>) => {
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect()
    const part = (at: number) => Math.min(Math.max(at, 0), 1)
    set({
      full: part((event.clientX - left) / width),
      bright: 1 - part((event.clientY - top) / height),
    })
  }
  const percent = (part: number) => `${Math.round(part * 100)}%`
  return (
    <div className="mt-3 grid gap-3">
      <div
        role="slider"
        tabIndex={0}
        aria-label={copy.field}
        aria-valuenow={Math.round(now.full * 100)}
        aria-valuetext={copy.fieldValue(percent(now.full), percent(now.bright))}
        onPointerDown={(event) => {
          if (event.button) return
          event.preventDefault()
          event.currentTarget.setPointerCapture(event.pointerId)
          stroke.current = newStroke()
          point(event)
        }}
        onPointerMove={(event) => stroke.current && point(event)}
        onLostPointerCapture={() => {
          stroke.current = ""
        }}
        onKeyDown={(event) => {
          const by = {
            ArrowLeft: { full: -0.02 },
            ArrowRight: { full: 0.02 },
            ArrowUp: { bright: 0.02 },
            ArrowDown: { bright: -0.02 },
          }[event.key] as Partial<Hsv> | undefined
          if (!by) return
          event.preventDefault()
          const move = (name: "full" | "bright") =>
            Math.min(Math.max(now[name] + (by[name] ?? 0), 0), 1)
          set({ full: move("full"), bright: move("bright") })
        }}
        className="relative h-32 cursor-crosshair touch-none rounded-[11px] outline-offset-2 outline-ring focus-visible:outline-2"
        style={{
          background: `linear-gradient(transparent, #000), linear-gradient(90deg, #fff, hsl(${now.hue} 100% 50%))`,
        }}
      >
        <span
          className="absolute -m-2 size-4 rounded-full border-[2.5px] border-white shadow-[0_0_0_1px_rgb(0_0_0/0.55)]"
          style={{ left: percent(now.full), top: percent(1 - now.bright) }}
        />
      </div>
      <input
        type="range"
        min={0}
        max={359}
        aria-label={copy.hue}
        value={Math.round(now.hue) % 360}
        onPointerDown={() => {
          stroke.current = newStroke()
        }}
        onPointerUp={() => {
          stroke.current = ""
        }}
        onChange={(event) => set({ hue: Number(event.target.value) })}
        className="hue-slider"
      />
      <div className={field}>
        <Swatch color={value} />
        <input
          aria-label={copy.code}
          value={typed ?? value}
          autoComplete="off"
          spellCheck={false}
          maxLength={9}
          onFocus={(event) => event.target.select()}
          onChange={(event) => {
            setTyped(event.target.value)
            const next = typedColor(event.target.value)
            // Three letters can still become six.
            if (next && next !== value && !/^#?.{3}$/.test(event.target.value.trim())) {
              onChange(next, newStroke())
            }
          }}
          onBlur={() => {
            const next = typed && typedColor(typed)
            if (next && next !== value) onChange(next, newStroke())
            setTyped(undefined)
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.blur()
          }}
          className={cn(input, "uppercase")}
        />
      </div>
    </div>
  )
}
