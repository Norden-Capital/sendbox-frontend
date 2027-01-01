"use client"

import { useMemo, useState } from "react"

import { Hint } from "@/components/app/hint"
import { editorCopy } from "@/components/editor/editorCopy"
import type { Work } from "@/lib/designs"
import { exportEmail, gmailCutsAt } from "@/lib/email/export"

import { builderCopy } from "./builderCopy"
import { CrossIcon } from "./switchIcons"

/** What to say about an email that Gmail cuts off. Only in the browser. */
export function useTooLong({ name, email }: Work) {
  const { size, isLong } = useMemo(
    () => exportEmail(email, name, location.origin),
    [email, name]
  )
  return isLong ? editorCopy.export.long(size, gmailCutsAt) : undefined
}

/**
 * Floats over the end of the page, as long as the email is looked at as it is sent.
 * Closed, it stays so until somebody comes back to look at it.
 */
export function LongNote({ work }: { work: Work }) {
  const words = useTooLong(work)
  const [closed, setClosed] = useState(false)
  if (!words || closed) return null
  return (
    <div className="long-note">
      <p role="status">{words}</p>
      <Hint
        text={builderCopy.hide}
        side="top"
        aria-label={builderCopy.hide}
        onClick={() => setClosed(true)}
        className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-[9px] outline-ring hover:bg-hover focus-visible:outline-2 [&_svg]:size-4"
        render={<button type="button" />}
      >
        <CrossIcon />
      </Hint>
    </div>
  )
}
