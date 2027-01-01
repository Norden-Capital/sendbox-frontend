"use client"

import { useEffect, useRef, useState } from "react"

import { Hint } from "@/components/app/hint"
import { AddIcon, LinkSquareIcon, MinusIcon } from "@/components/icons/iconsaxLinear"
import type { Space } from "@/lib/email/model"
import { sides } from "@/lib/email/render"
import { cn } from "@/lib/utils"

import { editorCopy } from "../editorCopy"
import { field, iconButton, input } from "./rows"

type Limits = { min?: number; max?: number }

/** While a button is held: when it starts to go on, and how fast. In ms. */
const hold = { after: 400, every: 60 }

const round = (value: number) => Math.round(value * 100) / 100

/** Less, the number, more. It can also be typed, or held down. */
export function Stepper({
  label,
  value,
  min = 0,
  max = 200,
  step = 1,
  unit = "px",
  onChange,
}: Limits & {
  label: string
  value: number
  step?: number
  unit?: string
  onChange: (value: number) => void
}) {
  const latest = useRef({ value, onChange })
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => {
    latest.current = { value, onChange }
  })
  const stop = () => clearTimeout(timer.current)
  useEffect(() => stop, [])

  function go(by: number) {
    const { value, onChange } = latest.current
    const next = Math.min(Math.max(round(value + by), min), max)
    if (next === value) return stop()
    onChange(next)
  }
  function press(by: number) {
    go(by)
    const again = () => {
      go(by)
      timer.current = setTimeout(again, hold.every)
    }
    timer.current = setTimeout(again, hold.after)
  }
  const button = (name: string, by: number, Icon: typeof AddIcon) => {
    const off = by < 0 ? value <= min : value >= max
    return (
      <button
        type="button"
        aria-label={`${label}: ${name}`}
        aria-disabled={off || undefined}
        onPointerDown={(event) => {
          if (event.button || off) return
          event.currentTarget.setPointerCapture(event.pointerId)
          press(by)
        }}
        onLostPointerCapture={stop}
        // Without a pointer: the keyboard
        onClick={(event) => {
          if (!event.detail) go(by)
        }}
        className="set-cell grid size-8 cursor-pointer touch-none place-items-center rounded-[9px] bg-raised text-icon shadow-[0_1px_3px_var(--tile-shadow)] outline-offset-1 outline-ring hover:bg-(--raised-hover) focus-visible:outline-2 aria-disabled:cursor-default aria-disabled:bg-transparent aria-disabled:opacity-40 aria-disabled:shadow-none [&_svg]:size-3.75"
      >
        <Icon />
      </button>
    )
  }
  return (
    <div
      role="group"
      aria-label={label}
      className="set-stepper inline-flex h-9.5 items-center rounded-xl bg-well p-0.75"
    >
      {button(editorCopy.less, -step, MinusIcon)}
      <label className="set-cell set-number flex h-8 w-14.5 items-center justify-center gap-0.5 rounded-lg text-ink tabular-nums -outline-offset-1 outline-ring focus-within:outline-2">
        <NumberInput
          label={label}
          value={value}
          min={min}
          max={max}
          onChange={onChange}
          className="max-w-[4ch] min-w-[1ch] flex-none text-right [field-sizing:content]"
        />
        <span className="text-xs/4 text-muted-foreground">{unit}</span>
      </label>
      {button(editorCopy.more, step, AddIcon)}
    </div>
  )
}

/** Counts as soon as it is a number that is possible. Arrow keys go up and down. */
function NumberInput({
  label,
  value,
  min = 0,
  max = 200,
  onChange,
  className,
}: Limits & {
  label: string
  value: number
  onChange: (value: number) => void
  className?: string
}) {
  const [typed, setTyped] = useState<string>()
  const change = (text: string) => {
    setTyped(text)
    const next = Number(text.replace(",", "."))
    if (!text.trim() || !Number.isFinite(next)) return
    if (next >= min && next <= max && round(next) !== value) onChange(round(next))
  }
  return (
    <input
      inputMode="decimal"
      aria-label={label}
      value={typed ?? String(value)}
      autoComplete="off"
      maxLength={5}
      onChange={(event) => change(event.target.value)}
      onFocus={(event) => event.target.select()}
      onBlur={() => {
        // Too much or too little becomes as much as possible.
        const next = Number(typed?.replace(",", ".") || NaN)
        if (Number.isFinite(next) && (next < min || next > max)) {
          onChange(Math.min(Math.max(round(next), min), max))
        }
        setTyped(undefined)
      }}
      onKeyDown={(event) => {
        const by = { ArrowUp: 1, ArrowDown: -1 }[event.key]
        if (event.key === "Enter") event.currentTarget.blur()
        if (!by) return
        event.preventDefault()
        setTyped(undefined)
        const next = Math.min(Math.max(round(value + by), min), max)
        if (next !== value) onChange(next)
      }}
      className={cn(input, className)}
    />
  )
}

/** Four sides: one number for all of them, or one each. In px. It has no name to be seen. */
export function Sides({
  label,
  value,
  onChange,
}: {
  label: string
  value: Space | undefined
  /** `side` is what was changed: each one is a step of its own to undo. */
  onChange: (value: Space | undefined, side: string) => void
}) {
  const all = sides(value)
  const same = all.every((each) => each === all[0])
  const [apart, setApart] = useState(!same)
  const { allSame, names } = editorCopy.sides
  const set = (next: [number, number, number, number], side: string) =>
    onChange(next.every((each) => !each) ? undefined : next, side)
  const together = !apart && same
  return (
    <div className="set-sides flex min-h-12 items-start justify-between gap-3 px-4.5 pb-3.25">
      {together ? (
        <Stepper
          label={label}
          value={all[0]}
          onChange={(next) => onChange(next || undefined, "all")}
        />
      ) : (
        <div className="set-four grid flex-1 grid-cols-4 gap-1.5">
          {names.map((name, at) => (
            <label
              key={name}
              className="set-cell set-number text-center text-xs/4 text-muted-foreground"
            >
              <span className={cn(field, "mb-1 h-9 px-1")}>
                <NumberInput
                  label={`${label}: ${name}`}
                  value={all[at]}
                  onChange={(next) => set(all.with(at, next) as typeof all, name)}
                  className="w-full text-center"
                />
              </span>
              {name}
            </label>
          ))}
        </div>
      )}
      <Hint
        text={allSame}
        aria-label={allSame}
        aria-pressed={together}
        onClick={() => {
          if (together) return setApart(true)
          setApart(false)
          if (!same) onChange(all[0] || undefined, "same")
        }}
        className={cn(iconButton, "mt-0.5 aria-pressed:chosen")}
        render={<button type="button" />}
      >
        <LinkSquareIcon />
      </Hint>
    </div>
  )
}
