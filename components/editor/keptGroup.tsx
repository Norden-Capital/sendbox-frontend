"use client"

import { useRef, useState } from "react"

import { Hint } from "@/components/app/hint"
import { sayProblem } from "@/components/app/messages"
import { problemText } from "@/components/app/problems"
import { RemovalQuestion } from "@/components/app/removalQuestion"
import { TrashIcon } from "@/components/icons/iconsaxLinear"
import type { KeptSection } from "@/lib/designs"
import { sectionToShow } from "@/lib/editor/keep"
import { moduleAsEmail } from "@/lib/email/module"
import { cn } from "@/lib/utils"

import { editorCopy } from "./editorCopy"
import type { Grab } from "./elements"
import { Fold } from "./fields/rows"
import { halfOf, Piece } from "./piece"
import type { Kept } from "./useKept"

const copy = editorCopy.kept

/** The sections that the team has kept. They are used like the ready-made ones. */
export function KeptGroup({
  kept,
  open,
  onOpen,
  held,
  grab,
  room,
  ref,
}: {
  kept: Kept
  open: boolean
  onOpen: (open: boolean) => void
  /** The name of what is being dragged from the panel */
  held?: string
  grab: Grab
  /** How wide a picture can be, in px */
  room: number
  ref: React.Ref<HTMLElement>
}) {
  const [asked, setAsked] = useState<KeptSection>()
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)
  const list = useRef<HTMLUListElement>(null)
  const { sections, total } = kept

  async function remove() {
    if (!asked || busy) return
    setBusy(true)
    // Its button is gone afterwards, so the keyboard goes on at a name that stays.
    const own = list.current?.closest("section")
    const stays = total > 1 ? own : own?.previousElementSibling
    const removed = await kept.remove(asked.id)
    setBusy(false)
    setAsking(false)
    if (!removed.ok) return sayProblem(problemText(removed.error))
    setTimeout(() => stays?.querySelector("button")?.focus())
  }
  async function more() {
    if (busy) return
    setBusy(true)
    const problem = await kept.loadMore(sections.length)
    setBusy(false)
    if (problem) sayProblem(problemText(problem))
  }

  return (
    <Fold ref={ref} label={copy.group} count={total} open={open} onOpen={onOpen}>
      <ul
        ref={list}
        className="set-pieces grid grid-cols-2 gap-x-2.5 gap-y-3.5 px-4.5 pb-4.5"
      >
        {sections.map((section) => (
          <KeptPiece
            key={section.id}
            section={section}
            held={held}
            grab={grab}
            width={halfOf(room)}
            onRemove={() => {
              setAsked(section)
              setAsking(true)
            }}
          />
        ))}
      </ul>
      {sections.length < total && (
        <div className="set-more px-4.5 pb-4.5 text-center">
          <button
            type="button"
            aria-disabled={busy || undefined}
            onClick={more}
            className="set-cell h-9 cursor-pointer rounded-[11px] bg-(--quiet) px-3.5 text-[13.5px]/5 text-ink outline-offset-2 outline-ring hover:bg-(--quiet-hover) focus-visible:outline-2 aria-disabled:opacity-60"
          >
            {copy.more}
          </button>
        </div>
      )}
      <RemovalQuestion
        open={asking}
        text={copy.removal(asked?.name ?? "")}
        busy={busy}
        onYes={remove}
        onCancel={() => setAsking(false)}
      />
    </Fold>
  )
}

function KeptPiece({
  section: { name, content },
  held,
  grab,
  width,
  onRemove,
}: {
  section: KeptSection
  held?: string
  grab: Grab
  width: number
  onRemove: () => void
}) {
  // The same all the time, or its picture would be drawn again and again.
  const [picture] = useState(() =>
    moduleAsEmail({ ...content, content: sectionToShow(content.content), id: "", name })
  )
  return (
    <li className="set-piece group relative min-w-0">
      <button
        type="button"
        {...grab(() => structuredClone(content.content), { name, picture })}
        className={cn(
          "block w-full cursor-grab touch-none text-left outline-none",
          held === name && "opacity-40"
        )}
      >
        <Piece
          email={picture}
          name={name}
          width={width}
          most={150}
          // As high as its button to remove it needs
          least={42}
          className="group-hover:shadow-[0_0_0_3px_var(--aim)] group-has-focus-visible:shadow-[0_0_0_3px_var(--aim)]"
        />
        <span className="mt-1.75 block truncate text-[13px]/4.25">{name}</span>
      </button>
      <Hint
        text={copy.remove}
        aria-label={copy.removeOne(name)}
        onClick={onRemove}
        className="absolute top-1.5 right-1.5 grid size-7.5 cursor-pointer place-items-center rounded-[9px] bg-[#161515] text-white opacity-0 shadow-[0_0_0_1.5px_rgb(255_255_255/0.55),0_6px_14px_-4px_rgb(0_0_0/0.6)] outline-offset-3 outline-white group-hover:opacity-100 group-has-focus-visible:opacity-100 hover:bg-destructive focus-visible:outline-2 [&_svg]:size-4.25"
        render={<button type="button" />}
      >
        <TrashIcon />
      </Hint>
    </li>
  )
}
