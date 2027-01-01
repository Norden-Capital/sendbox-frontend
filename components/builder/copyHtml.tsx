"use client"

import { useEffect, useState } from "react"

import { Hint } from "@/components/app/hint"
import { sayProblem } from "@/components/app/messages"
import { editorCopy } from "@/components/editor/editorCopy"

import { CopyIcon, TickIcon } from "./switchIcons"

const copy = editorCopy.export
/** How long it says that it has worked, in ms */
const shown = 1800

/** Copies all of the HTML. It floats over the code, and stays when that scrolls. */
export function CopyHtml({
  html,
  hasLocalPictures,
}: {
  html: string
  /** Nobody else can see them: see lib/email/export.ts */
  hasLocalPictures: boolean
}) {
  /** Another object each time, so that it stays as long after the second click. */
  const [copied, setCopied] = useState<{ html: string }>()
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(undefined), shown)
    return () => clearTimeout(timer)
  }, [copied])
  // Not of what the email was before
  const isCopied = copied?.html === html

  async function copyIt() {
    try {
      await navigator.clipboard.writeText(html)
      setCopied({ html })
      if (hasLocalPictures) sayProblem(copy.localPictures)
    } catch {
      setCopied(undefined)
      sayProblem(copy.notCopied)
    }
  }
  return (
    <div className="button-box copy-html">
      <Hint
        text={copy.copy}
        side="bottom"
        off={isCopied}
        aria-label={copy.copy}
        onClick={copyIt}
        className="box-button min-w-11 gap-1.5 px-3 text-[13px]/5"
        render={<button type="button" />}
      >
        {isCopied ? <TickIcon /> : <CopyIcon />}
        {isCopied && <span aria-hidden>{copy.copied}</span>}
      </Hint>
      <span role="status" className="sr-only">
        {isCopied && copy.copied}
      </span>
    </div>
  )
}
