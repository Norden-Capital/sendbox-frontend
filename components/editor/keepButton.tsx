"use client"

import { Popover } from "@base-ui/react/popover"
import { useRef, useState } from "react"

import { useFrame } from "@/components/app/frameContext"
import { Hint } from "@/components/app/hint"
import { problemText } from "@/components/app/problems"
import { ArchiveAddIcon, TickCircleIcon } from "@/components/icons/iconsaxLinear"
import { longestName } from "@/lib/designs"
import { firstWords, sectionToKeep } from "@/lib/editor/keep"
import type { Email } from "@/lib/email/model"
import { cn } from "@/lib/utils"

import { editorCopy } from "./editorCopy"
import { field, iconButton, input } from "./fields/rows"
import { useKeeping } from "./useKept"

const copy = editorCopy.keep

/** Keeps a section for later, for the whole team. It only asks for a name. */
export function KeepButton({
  email,
  at,
  className,
}: {
  email: Email
  /** Which section it is */
  at: number
  className?: string
}) {
  const { popups } = useFrame()
  const { onShow } = useKeeping()
  const [open, setOpen] = useState(false)
  const nameField = useRef<HTMLInputElement>(null)
  const shown = useRef(false)
  return (
    <Popover.Root
      open={open}
      onOpenChange={(open) => {
        shown.current = false
        setOpen(open)
      }}
    >
      <Hint
        text={copy.open}
        off={open}
        aria-label={copy.open}
        className={cn(iconButton, "data-popup-open:bg-hover", className)}
        render={<Popover.Trigger />}
      >
        <ArchiveAddIcon />
      </Hint>
      <Popover.Portal container={popups}>
        <Popover.Positioner sideOffset={6} collisionPadding={8} className="z-50">
          <Popover.Popup
            aria-label={copy.open}
            initialFocus={nameField}
            // The section in the panel gets the keyboard then.
            finalFocus={() => !shown.current}
            className="flyout w-72 p-3.5"
          >
            <KeepWindow
              email={email}
              at={at}
              nameField={nameField}
              onShow={() => {
                shown.current = true
                setOpen(false)
                onShow()
              }}
            />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}

const button =
  "h-9.5 w-full cursor-pointer rounded-xl text-sm/5 outline-offset-2 outline-ring focus-visible:outline-2 aria-disabled:cursor-default aria-disabled:opacity-60"

function KeepWindow({
  email,
  at,
  nameField,
  onShow,
}: {
  email: Email
  at: number
  nameField: React.RefObject<HTMLInputElement | null>
  onShow: () => void
}) {
  const { keep } = useKeeping()
  const [name, setName] = useState(
    () => firstWords(email.stripes[at]) || editorCopy.parts.stripe
  )
  const [state, setState] = useState<"asking" | "keeping" | "kept">("asking")
  const [problem, setProblem] = useState<string>()
  // Stays the same when somebody tries again, so that it is never there twice.
  const id = useRef<string>(undefined)

  async function keepIt() {
    const wanted = name.trim()
    if (!wanted || state === "keeping") return
    setState("keeping")
    setProblem(undefined)
    id.current ??= crypto.randomUUID()
    const { current: own } = id
    const kept = await keep(own, wanted, sectionToKeep(email, at))
    if (kept.ok) return setState("kept")
    setState("asking")
    const { errors, status } = kept.error
    if (errors?.id) id.current = undefined
    setProblem(
      status === 413 ? copy.tooBig : errors ? copy.again : problemText(kept.error)
    )
  }

  if (state === "kept") {
    return (
      <>
        <p
          role="status"
          className="mb-3 flex items-center gap-1.75 text-[14.5px]/5 text-ink"
        >
          <TickCircleIcon className="size-4.5 text-icon" />
          {copy.done}
        </p>
        <button
          type="button"
          autoFocus
          onClick={onShow}
          className={cn(button, "bg-(--quiet) text-ink hover:bg-(--quiet-hover)")}
        >
          {copy.show}
        </button>
      </>
    )
  }
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        void keepIt()
      }}
    >
      <label className="block text-[13.5px]/5">
        {copy.name}
        <span className={cn(field, "mt-1.75")}>
          <input
            ref={nameField}
            value={name}
            maxLength={longestName}
            autoComplete="off"
            onFocus={(event) => event.target.select()}
            onChange={(event) => setName(event.target.value)}
            className={cn(input, "selection:bg-pick selection:text-white")}
          />
        </span>
      </label>
      {problem && (
        <p role="alert" className="mt-2 text-[12.5px]/4.25 text-(--wrong)">
          {problem}
        </p>
      )}
      <button
        type="submit"
        aria-disabled={!name.trim() || state === "keeping" || undefined}
        className={cn(
          button,
          "mt-2.5 bg-ink text-on-ink not-aria-disabled:hover:opacity-90"
        )}
      >
        {state === "keeping" ? copy.keeping : copy.keep}
      </button>
    </form>
  )
}
