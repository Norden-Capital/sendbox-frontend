"use client"

import { AlertDialog } from "@base-ui/react/alert-dialog"

import { hasOpenWork } from "@/components/editor/openWork"

import { appCopy } from "./appCopy"
import { DialogBox, dialogButton } from "./dialog"

const copy = appCopy.sessionEnded
/** It carries whether unsaved work is kept, and so what to say. */
const dialog = AlertDialog.createHandle<{ kept: boolean }>()

export function tellSessionEnded() {
  if (!dialog.isOpen) dialog.openWithPayload({ kept: hasOpenWork() })
}

/** Over the page they were on, which they come back to. There is no other way out. */
export function SessionEnded() {
  return (
    <AlertDialog.Root
      handle={dialog}
      onOpenChange={(open, details) => {
        if (!open) details.cancel()
      }}
    >
      {({ payload }) => (
        <DialogBox title={copy.title} text={payload?.kept ? copy.textKept : copy.text}>
          <button
            type="button"
            onClick={() => {
              const here = location.pathname + location.search
              location.replace(`/login?next=${encodeURIComponent(here)}`)
            }}
            className={dialogButton("strong")}
          >
            {copy.button}
          </button>
        </DialogBox>
      )}
    </AlertDialog.Root>
  )
}
