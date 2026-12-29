"use client"

import { AlertDialog } from "@base-ui/react/alert-dialog"

import { Button } from "@/components/ui/button"

import { appCopy } from "./appCopy"
import { DialogFrame, DialogText, DialogTitle } from "./dialogFrame"

const copy = appCopy.sessionEnded
const dialog = AlertDialog.createHandle()

export function tellSessionEnded() {
  if (!dialog.isOpen) dialog.open(null)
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
      <DialogFrame>
        <DialogTitle>{copy.title}</DialogTitle>
        <DialogText>{copy.text}</DialogText>
        <div className="mt-5 flex justify-end">
          <Button
            variant="strong"
            size="dialog"
            onClick={() => {
              const here = location.pathname + location.search
              location.replace(`/login?next=${encodeURIComponent(here)}`)
            }}
          >
            {copy.button}
          </Button>
        </div>
      </DialogFrame>
    </AlertDialog.Root>
  )
}
