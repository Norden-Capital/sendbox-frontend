import { cn } from "@/lib/utils"

import { editorCopy } from "../editorCopy"
import { ArrowLeft2Icon } from "../signs"

/*
 * The names that start with "set-" have no look of their own. By them, the new builder
 * gives all of this its own one: app/panels.css.
 */

/** Everything in the panel that is a button and only an icon */
export const iconButton = cn(
  "set-cell set-icon grid size-8 shrink-0 cursor-pointer place-items-center rounded-[9px] text-icon outline-offset-1 outline-ring hover:bg-hover focus-visible:outline-2",
  "aria-disabled:cursor-default aria-disabled:opacity-40 aria-disabled:hover:bg-transparent [&_svg]:size-4.5"
)

/** Around what somebody can write in */
export const field = cn(
  "set-field flex h-9.5 min-w-0 items-center gap-2 rounded-xl bg-well px-3 text-[13.5px]/5 text-ink shadow-[inset_0_0_0_1px_var(--well-line)]",
  "focus-within:shadow-[inset_0_0_0_2px_var(--ring)] [&>svg]:size-4.25 [&>svg]:shrink-0 [&>svg]:text-icon"
)

/** In there. The line around it shows where the keyboard is. */
export const input =
  "min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground"

type RowProps = {
  label: string
  /** Only where somebody has changed what the whole email says */
  onBack?: () => void
  children: React.ReactNode
}

/** Its name on the left, one part on the right */
export function Row({ label, onBack, children }: RowProps) {
  return (
    <div className="set-row flex min-h-12 items-center justify-between gap-3 px-4.5 py-1">
      <span className="set-name min-w-0">
        <span className="block">{label}</span>
        <Back onBack={onBack} />
      </span>
      {children}
    </div>
  )
}

/** The part below its name, over the whole width */
export function TallRow({
  label,
  end,
  note,
  onBack,
  children,
}: RowProps & {
  /** Beside the name */
  end?: React.ReactNode
  note?: string
}) {
  return (
    <div className="set-tall flex flex-col gap-2 px-4.5 pt-2.5 pb-3.25">
      <div className="set-head flex min-h-6 items-center justify-between gap-3">
        <span className="min-w-0">
          <span className="block">{label}</span>
          <Back onBack={onBack} />
        </span>
        {end}
      </div>
      {children}
      {note && <p className="set-note text-xs/4 text-muted-foreground">{note}</p>}
    </div>
  )
}

function Back({ onBack }: Pick<RowProps, "onBack">) {
  return (
    onBack && (
      <button
        type="button"
        onClick={onBack}
        className="-mx-0.5 cursor-pointer rounded-sm px-0.5 text-xs/4 text-muted-foreground underline underline-offset-2 outline-ring hover:text-ink focus-visible:outline-2"
      >
        {editorCopy.backToNormal}
      </button>
    )
  )
}

/** Between rows that don't belong together. Only the new builder shows it. */
export const GroupEnd = () => <span className="set-end hidden" />

/** Turned to where something opens */
export function Wedge({ className }: { className?: string }) {
  return (
    <ArrowLeft2Icon
      className={cn("size-3.75 shrink-0 -rotate-90 text-icon", className)}
    />
  )
}

/** A name that folds open. What is in it is only there while it is open. */
export function Fold({
  label,
  count,
  open,
  onOpen,
  ref,
  children,
}: {
  label: string
  count?: number
  open: boolean
  onOpen: (open: boolean) => void
  ref?: React.Ref<HTMLElement>
  children: React.ReactNode
}) {
  return (
    <section ref={ref} className="set-stack">
      <button
        type="button"
        aria-expanded={open}
        onClick={({ currentTarget }) => {
          onOpen(!open)
          if (open) return
          // What is in it can be below the edge.
          requestAnimationFrame(() =>
            currentTarget.parentElement?.scrollIntoView({ block: "nearest" })
          )
        }}
        className="set-cell set-fold flex h-12 w-full cursor-pointer items-center px-4.5 text-left text-[14.5px]/5 text-ink -outline-offset-3 outline-ring hover:bg-hover focus-visible:outline-2"
      >
        <span className="flex-1">{label}</span>
        {count !== undefined && (
          <span className="mr-2.5 text-[12.5px]/4 text-muted-foreground">{count}</span>
        )}
        <Wedge className={open ? "rotate-90" : undefined} />
      </button>
      {open && children}
    </section>
  )
}
