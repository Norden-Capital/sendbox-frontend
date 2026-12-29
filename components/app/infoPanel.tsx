"use client"

import { Dialog } from "@base-ui/react/dialog"
import Link from "next/link"
import { useLayoutEffect, useRef } from "react"

import { SidebarRightIcon, type IconProps } from "@/components/icons/iconsax"
import { IconButton } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { useFrame } from "./frameContext"

const look =
  "panel lit-info no-scrollbar flex min-h-0 flex-col overflow-y-auto outline-none"

/** The third column, or over the page where there is no room for one. */
export function InfoPanel({
  name,
  children,
}: {
  name: string
  children: React.ReactNode
}) {
  const { view, setView, over, closeOver, popups } = useFrame()
  const popup = useRef<HTMLDivElement>(null)
  const label = `Close ${name[0].toLowerCase()}${name.slice(1)}`
  const header =
    "mt-3 flex h-8.5 shrink-0 items-center justify-between pr-3.5 pl-5 phone:h-11"
  const heading = "text-[15px] font-semibold tracking-[-0.015em] text-ink"

  return (
    <>
      {!view.infoClosed && (
        <aside aria-label={name} className={cn(look, "w-73 shrink-0 narrow:hidden")}>
          <header className={header}>
            <h2 className={heading}>{name}</h2>
            <IconButton label={label} onClick={() => setView({ infoClosed: true })}>
              <SidebarRightIcon />
            </IconButton>
          </header>
          {children}
        </aside>
      )}
      <Dialog.Root
        open={over !== false}
        modal={over === "sheet"}
        // Beside the list it stays, so that another row can be chosen.
        disablePointerDismissal={over === "panel"}
        onOpenChange={(open) => {
          if (!open) closeOver()
        }}
      >
        <Dialog.Portal container={popups}>
          {over === "sheet" && (
            <Dialog.Backdrop className="fixed inset-0 z-30 bg-(--veil)" />
          )}
          <Dialog.Popup
            ref={popup}
            initialFocus={popup}
            className={cn(
              look,
              "fixed z-30 shadow-popup",
              over === "sheet"
                ? "inset-x-1.5 bottom-1.5 max-h-[calc(100svh-58px)]"
                : "inset-y-2 right-2 w-75"
            )}
          >
            <header className={header}>
              <Dialog.Title className={heading}>{name}</Dialog.Title>
              <Dialog.Close render={<IconButton label={label} />}>
                <SidebarRightIcon />
              </Dialog.Close>
            </header>
            {children}
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  )
}

export function InfoBody({ children }: { children: React.ReactNode }) {
  return (
    <div aria-live="polite" className="grid gap-3 px-5 py-3.5">
      {children}
    </div>
  )
}

export function InfoHeading({ children }: { children: string }) {
  return (
    <h3 className="mt-2 text-[14.5px]/5 font-semibold tracking-[-0.015em] text-ink">
      {children}
    </h3>
  )
}

export function InfoText({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[12.5px]/4.75 text-muted-foreground">{children}</p>
  )
}

/** Names and values, one below the other. Leaves out the ones without a value. */
export function InfoList({
  rows,
}: {
  rows: [name: string, value: React.ReactNode][]
}) {
  return (
    <dl className="grid gap-1.75 text-[12.5px]">
      {rows.map(
        ([name, value]) =>
          value && (
            <div key={name} className="flex justify-between gap-3">
              <dt className="whitespace-nowrap">{name}</dt>
              <dd className="text-right font-[550] wrap-anywhere text-ink tabular-nums">
                {value}
              </dd>
            </div>
          )
      )}
    </dl>
  )
}

/** The numbers shown last, so that they run on from there. */
const shown = new Map<string, { value: number; part: number }>()
const RUN_MS = 700

/** A number in a card, with a bar when it is a part of something. */
export function Stat({
  label,
  value,
  after,
  part,
  amber,
}: {
  label: string
  /** A number runs from the last one that was shown under the same label. */
  value: number | string
  after?: string
  /** 0 to 100 */
  part?: number
  amber?: boolean
}) {
  const number = useRef<HTMLSpanElement>(null)
  const bar = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    if (typeof value !== "number") return
    const from = shown.get(label) ?? { value: 0, part: 0 }
    const to = { value, part: part ?? 0 }
    shown.set(label, to)
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    if (from.value === to.value && from.part === to.part) return

    const start = performance.now()
    let frame = 0
    let finished = false
    const step = () => {
      const t = Math.min(1, (performance.now() - start) / RUN_MS)
      const done = 1 - (1 - t) ** 3
      const at = (key: "value" | "part") => from[key] + (to[key] - from[key]) * done
      if (number.current) number.current.textContent = `${Math.round(at("value"))}`
      if (bar.current) bar.current.style.width = `${at("part")}%`
      if (t < 1) frame = requestAnimationFrame(step)
      else finished = true
    }
    step()
    return () => {
      cancelAnimationFrame(frame)
      if (!finished) shown.set(label, from)
    }
  }, [label, value, part])

  return (
    <div className="rounded-[15px] border bg-card px-3.75 pt-3 pb-3.75 shadow-card">
      <p className="text-[12.5px]/4.5">{label}</p>
      <strong className="mt-0.5 block text-[19px]/6.25 font-semibold tracking-[-0.025em] text-ink tabular-nums">
        {typeof value === "number" ? (
          // Screen readers only get the final number.
          <>
            <span ref={number} aria-hidden>
              {value}
            </span>
            <span className="sr-only">{value}</span>
          </>
        ) : (
          value
        )}
        {after && (
          <small className="text-[13px] font-[450] tracking-[-0.005em] text-muted-foreground">
            {" "}
            {after}
          </small>
        )}
      </strong>
      {part !== undefined && (
        <div className="mt-2.25 h-2 overflow-hidden rounded bg-track">
          <span
            ref={bar}
            style={{ width: `${part}%` }}
            className={cn(
              "block h-full rounded bg-linear-to-r",
              amber ? "from-(--amber-1) to-(--amber-2)" : "from-(--blue-1) to-(--blue-2)"
            )}
          />
        </div>
      )}
    </div>
  )
}

/** What can be done with the chosen one, at the bottom of the panel. */
export function InfoActions({ children }: { children: React.ReactNode }) {
  return <div className="mt-auto px-3 pt-2 pb-3">{children}</div>
}

const action =
  "flex h-8.5 w-full cursor-pointer items-center gap-2.75 rounded-[10px] px-2 text-left font-medium outline-offset-2 outline-ring transition-colors hover:bg-accent hover:text-ink focus-visible:outline-2 aria-disabled:cursor-progress phone:h-11.5"

export function InfoAction({
  icon: Icon,
  danger,
  busy,
  href,
  onClick,
  children,
}: {
  icon: React.ComponentType<IconProps>
  danger?: boolean
  busy?: boolean
  href?: string
  onClick?: () => void
  children: string
}) {
  const className = cn(action, danger && "text-red hover:bg-red-soft hover:text-red")
  const content = (
    <>
      <Icon className="size-4.5 shrink-0" />
      <span className="truncate">{children}</span>
    </>
  )
  return href ? (
    <Link href={href} className={className}>
      {content}
    </Link>
  ) : (
    <button
      type="button"
      aria-disabled={busy || undefined}
      onClick={busy ? undefined : onClick}
      className={className}
    >
      {content}
    </button>
  )
}

/** While the panel waits for its first answer. */
export function InfoWaiting() {
  const bar = "block rounded-[5px] bg-track animate-breathe motion-reduce:animate-none"
  return (
    <div aria-hidden className="grid animate-waiting gap-3.25 px-5 py-3.5">
      <i className={cn(bar, "h-20.5 rounded-[15px]")} />
      <i className={cn(bar, "h-20.5 rounded-[15px]")} />
      <i className={cn(bar, "h-2.25 w-[46%]")} />
      <i className={cn(bar, "h-2.25 w-[88%]")} />
      <i className={cn(bar, "h-2.25 w-[74%]")} />
    </div>
  )
}
