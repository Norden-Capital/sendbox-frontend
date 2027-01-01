"use client"

import { AlertDialog } from "@base-ui/react/alert-dialog"

import type { Icon } from "@/components/icons/iconsax"

import { DialogBox, dialogButton } from "./dialog"

export type QuestionWords = {
  title: string
  yes: string
  /** Instead of yes, while it happens */
  doing: string
  cancel: string
}

/** Asks before something ends or is removed, always in the same way. */
export function Question({
  words,
  text,
  Icon,
  open,
  busy,
  onYes,
  onCancel,
}: {
  words: QuestionWords
  /** What will happen, and what that means */
  text: string
  Icon: Icon
  open: boolean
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
          onClick={() => {
            if (!busy) onYes()
          }}
          className={dialogButton("destructive")}
        >
          <Icon />
          {busy ? words.doing : words.yes}
        </button>
      </DialogBox>
    </AlertDialog.Root>
  )
}
