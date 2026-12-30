"use client"

import { AlertDialog } from "@base-ui/react/alert-dialog"

import { TrashIcon } from "@/components/icons/iconsax"

import { appCopy } from "./appCopy"
import { DialogBox, dialogButton } from "./dialog"

const words = appCopy.removal

/** Asks before anything is removed, always in the same way. */
export function RemovalQuestion({
  open,
  text,
  busy,
  onYes,
  onCancel,
}: {
  open: boolean
  /** What is removed, and what that means */
  text: string
  busy: boolean
  onYes: () => void
  onCancel: () => void
}) {
  return (
    <AlertDialog.Root
      open={open}
      onOpenChange={(open) => {
        if (!open && !busy) onCancel()
      }}
    >
      <DialogBox title={words.title} text={text} cancel={words.cancel} busy={busy}>
        <button
          type="button"
          aria-disabled={busy || undefined}
          onClick={onYes}
          className={dialogButton("destructive")}
        >
          <TrashIcon />
          {busy ? words.removing : words.yes}
        </button>
      </DialogBox>
    </AlertDialog.Root>
  )
}
