"use client"

import { Menu } from "@base-ui/react/menu"
import { useState } from "react"

import { useFrame } from "@/components/app/frameContext"
import { Hint } from "@/components/app/hint"
import { sayProblem } from "@/components/app/messages"
import { editorCopy } from "@/components/editor/editorCopy"
import type { Work } from "@/lib/designs"
import { exportEmail, fileNameOf, gmailCutsAt } from "@/lib/email/export"
import { saveFile } from "@/lib/saveFile"

import { builderCopy } from "./builderCopy"
import { isMac } from "./keys"
import {
  CloudChangeIcon,
  CloudCrossIcon,
  CloudIcon,
  CloudTickIcon,
  DownIcon,
} from "./switchIcons"
import type { SaveStep } from "./useSave"

const copy = builderCopy.saving

const icons = {
  save: CloudIcon,
  saving: CloudChangeIcon,
  saved: CloudTickIcon,
  failed: CloudCrossIcon,
}

/** Its cloud says how the saving goes. A click opens the ways to save. */
export function SaveMenu({
  work,
  step,
  anchor,
  onSave,
  onSaveAndClose,
}: {
  work: Work | undefined
  step: SaveStep
  /** The menu opens below this, and ends where it ends. */
  anchor: React.RefObject<HTMLElement | null>
  onSave: () => void
  onSaveAndClose: () => void
}) {
  const { popups } = useFrame()
  const [open, setOpen] = useState(false)
  const Cloud = icons[step]
  return (
    <Menu.Root open={open} onOpenChange={setOpen}>
      <Hint
        text={copy.steps[step]}
        side="bottom"
        off={open}
        aria-label={`${copy.save}: ${copy.steps[step]}`}
        data-step={step}
        className="box-button save-button"
        render={<Menu.Trigger disabled={!work} />}
      >
        <DownIcon className="-mx-1" />
        <span className="save-cloud">
          <Cloud key={step} />
        </span>
      </Hint>
      <Menu.Portal container={popups}>
        <Menu.Positioner
          anchor={anchor}
          align="end"
          sideOffset={8}
          collisionPadding={8}
          className="z-50 outline-none"
        >
          <Menu.Popup className="flyout w-54 p-1.25">
            <Way
              off={step === "saved" || step === "saving"}
              keys={builderCopy.keys[isMac() ? "mac" : "others"].save}
              onClick={onSave}
            >
              {step === "failed" ? copy.again : copy.save}
            </Way>
            <Way onClick={onSaveAndClose}>{copy.andClose}</Way>
            <Way onClick={() => work && saveAsFile(work)}>{copy.asFile}</Way>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}

function Way({
  off,
  keys,
  onClick,
  children,
}: {
  off?: boolean
  keys?: string
  onClick: () => void
  children: string
}) {
  return (
    <Menu.Item
      disabled={off}
      onClick={onClick}
      className="flex h-9 cursor-pointer items-center justify-between rounded-[9px] px-2.5 text-[13.5px]/5 outline-none select-none data-disabled:cursor-default data-disabled:opacity-45 data-highlighted:bg-hover data-highlighted:text-ink data-disabled:data-highlighted:text-inherit"
    >
      {children}
      {keys && <span className="text-[12px]/5 text-muted-foreground">{keys}</span>}
    </Menu.Item>
  )
}

/** The HTML that would be sent, in the downloads. The email isn't saved by that. */
function saveAsFile({ name, email }: Work) {
  const { html, size, isLong, hasLocalPictures } = exportEmail(
    email,
    name,
    location.origin
  )
  saveFile(new Blob([html], { type: "text/html;charset=utf-8" }), fileNameOf(name))
  const words = editorCopy.export
  const notes = [
    isLong && words.long(size, gmailCutsAt),
    hasLocalPictures && words.localPictures,
  ].filter(Boolean)
  if (notes.length) sayProblem(notes.join(" "))
}
