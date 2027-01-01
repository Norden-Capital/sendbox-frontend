"use client"

import { memo, useEffect, useMemo, useRef, useState } from "react"

import type { Work } from "@/lib/designs"
import { exportEmail } from "@/lib/email/export"

import { builderCopy } from "./builderCopy"
import { CopyHtml } from "./copyHtml"
import { linesOf } from "./htmlPieces"
import { isElsewhere } from "./keys"
import { movement } from "./room"
import { Scroller } from "./scroller"

/**
 * The HTML that would be sent, in the left half of the window. What is in the sheet is
 * only there while it can be seen.
 */
export function HtmlSheet({ work, open }: { work: Work; open: boolean }) {
  const [isLeft, setLeft] = useState(!open)
  if (open && isLeft) setLeft(false)
  useEffect(() => {
    if (open) return
    const timer = setTimeout(() => setLeft(true), movement)
    return () => clearTimeout(timer)
  }, [open])
  return (
    <div data-open={open || undefined} className="sheet html-sheet">
      {!isLeft && <Code work={work} />}
    </div>
  )
}

/** To read and to copy. Only in the browser. */
function Code({ work: { name, email } }: { work: Work }) {
  const { html, hasLocalPictures } = useMemo(
    () => exportEmail(email, name, location.origin),
    [email, name]
  )
  const code = useRef<HTMLElement>(null)
  // "Select all" means the code here, and not the whole page.
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== "a" || !(event.ctrlKey || event.metaKey)) return
      if (event.shiftKey || event.altKey || !code.current || isElsewhere(event)) return
      event.preventDefault()
      getSelection()?.selectAllChildren(code.current)
    }
    addEventListener("keydown", onKey)
    return () => removeEventListener("keydown", onKey)
  }, [])
  return (
    <>
      <Scroller label={builderCopy.html}>
        <pre className="html-code">
          <code
            ref={code}
            // Exactly the code, without our colors
            onCopy={(event) => {
              const selection = getSelection()
              if (!selection?.rangeCount) return
              const { textContent } = selection.getRangeAt(0).cloneContents()
              event.clipboardData.setData("text/plain", textContent ?? "")
              event.preventDefault()
            }}
          >
            <Lines html={html} />
          </code>
        </pre>
      </Scroller>
      <CopyHtml html={html} hasLocalPictures={hasLocalPictures} />
    </>
  )
}

const Lines = memo(function Lines({ html }: { html: string }) {
  const lines = linesOf(html)
  return lines.map((pieces, at) => (
    <span key={at} data-line={at + 1} className="html-line">
      {pieces.map(({ kind, text }, i) =>
        kind ? (
          <span key={i} data-kind={kind}>
            {text}
          </span>
        ) : (
          text
        )
      )}
      {at < lines.length - 1 && "\n"}
    </span>
  ))
})
