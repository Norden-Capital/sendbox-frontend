"use client"

import { Popover } from "@base-ui/react/popover"
import { useMemo, useState } from "react"

import { useFrame } from "@/components/app/frameContext"
import {
  DocumentCopyIcon,
  type Icon,
  ReceiveSquare01Icon,
  TickCircleIcon,
} from "@/components/icons/iconsax"
import { exportEmail, fileNameOf, gmailCutsAt } from "@/lib/email/export"
import type { Email } from "@/lib/email/model"
import { saveFile } from "@/lib/saveFile"

import { editorCopy } from "./editorCopy"
import { Wedge } from "./fields/rows"

const copy = editorCopy.export

type Exported = { email: Email; name: string }

/** The email as HTML, for another program */
export function ExportButton(exported: Exported) {
  const { popups } = useFrame()
  const [open, setOpen] = useState(false)
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger className="flex h-9 shrink-0 cursor-pointer items-center gap-1.75 rounded-[11px] bg-ink pr-2.25 pl-2.75 text-on-ink outline-offset-2 outline-ring hover:opacity-90 focus-visible:outline-2">
        <ReceiveSquare01Icon className="size-4.5" />
        {copy.open}
        <Wedge className="size-3.5 text-current" />
      </Popover.Trigger>
      <Popover.Portal container={popups}>
        <Popover.Positioner
          side="bottom"
          align="end"
          sideOffset={6}
          collisionPadding={8}
          className="z-50"
        >
          <Popover.Popup aria-label={copy.open} className="flyout w-59 p-1.25">
            <Ways {...exported} onDone={() => setOpen(false)} />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}

function Ways({ email, name, onDone }: Exported & { onDone: () => void }) {
  const { html, size, isLong, hasLocalPictures } = useMemo(
    () => exportEmail(email, name, location.origin),
    [email, name]
  )
  /** The HTML that was copied, or could not be */
  const [copied, setCopied] = useState<{ html: string; worked: boolean }>()
  const last = copied?.html === html ? copied : undefined

  async function copyIt() {
    try {
      await navigator.clipboard.writeText(html)
      setCopied({ html, worked: true })
    } catch {
      setCopied({ html, worked: false })
    }
  }
  function download() {
    saveFile(new Blob([html], { type: "text/html;charset=utf-8" }), fileNameOf(name))
    onDone()
  }

  const notes = [
    last && !last.worked && copy.notCopied,
    isLong && copy.long(size, gmailCutsAt),
    hasLocalPictures && copy.localPictures,
  ].filter((note) => typeof note === "string")
  return (
    <>
      <Way Icon={last?.worked ? TickCircleIcon : DocumentCopyIcon} onClick={copyIt}>
        <span role="status">{last?.worked ? copy.copied : copy.copy}</span>
      </Way>
      <Way Icon={ReceiveSquare01Icon} onClick={download}>
        {copy.download}
      </Way>
      {!!notes.length && (
        <div className="mx-2.5 mt-1.5 space-y-2 border-t border-part pt-2.5 pb-2 text-[12.5px]/4.25 text-muted-foreground">
          {notes.map((note) => (
            <p key={note} role={note === copy.notCopied ? "alert" : undefined}>
              {note}
            </p>
          ))}
        </div>
      )}
    </>
  )
}

function Way({
  Icon,
  onClick,
  children,
}: {
  Icon: Icon
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-9 w-full cursor-pointer items-center justify-between rounded-[9px] px-2.5 text-[13.5px]/5 outline-ring hover:bg-hover hover:text-ink focus-visible:outline-2"
    >
      {children}
      <Icon className="size-4 text-icon" />
    </button>
  )
}
