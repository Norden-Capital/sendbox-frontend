"use client"

import Link from "next/link"
import { useRef } from "react"

import { Hint } from "@/components/app/hint"
import { emailsPages } from "@/components/emails/emailsPages"
import type { Work } from "@/lib/designs"

import { builderCopy as copy } from "./builderCopy"
import { SaveMenu } from "./saveMenu"
import { CrossIcon } from "./switchIcons"
import type { SaveStep } from "./useSave"

/** Saving and closing, in the look of the switch. */
export function SaveBox({
  work,
  step,
  unsaved,
  asksFirst,
  onSave,
  onSaveAndClose,
}: {
  work: Work | undefined
  step: SaveStep
  /** What Close says */
  unsaved: boolean
  /** Whether something would be lost by closing */
  asksFirst: boolean
  onSave: () => void
  onSaveAndClose: () => void
}) {
  const box = useRef<HTMLDivElement>(null)
  return (
    <div ref={box} className="button-box">
      <SaveMenu
        work={work}
        step={step}
        anchor={box}
        onSave={onSave}
        onSaveAndClose={onSaveAndClose}
      />
      <Hint
        text={copy.close(unsaved)}
        side="bottom"
        aria-label={copy.close(unsaved)}
        className="box-button w-8.5"
        render={<Link href={emailsPages.saved} />}
        onClick={(event) => {
          // On its way to the server: then it only takes a moment.
          if (step === "saving") {
            event.preventDefault()
            onSaveAndClose()
          } else if (asksFirst) {
            // Leaves as closing the tab does, and so with the browser's question.
            event.preventDefault()
            location.assign(emailsPages.saved)
          }
        }}
      >
        <CrossIcon />
      </Hint>
      <span role="status" className="sr-only">
        {copy.saving.steps[step]}
      </span>
    </div>
  )
}
