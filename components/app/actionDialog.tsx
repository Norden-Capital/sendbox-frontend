"use client"

import { AlertDialog } from "@base-ui/react/alert-dialog"
import { Dialog } from "@base-ui/react/dialog"
import { useRef, useState } from "react"

import { InfoCircleIcon } from "@/components/icons/iconsax"
import { Button } from "@/components/ui/button"

import { appCopy } from "./appCopy"
import { DialogFrame, DialogText, DialogTitle } from "./dialogFrame"
import { whereToGoOn } from "./focus"
import {
  Form,
  type FieldErrors,
  type FormAnswer,
  FormProblem,
  type FormValues,
  useForm,
} from "./form"

/**
 * A question, or a short form when it has fields. Shown for as long as it is
 * rendered. It closes only when `send` worked, and then calls `onDone`.
 */
export function ActionDialog({
  title,
  text,
  note,
  button,
  busy,
  keep = appCopy.buttons.cancel,
  risk,
  row,
  check,
  send,
  onClose,
  onDone,
  children,
}: {
  title: string
  text?: string
  /** A quiet hint below the fields. */
  note?: string
  button: string
  /** On the button while it waits. */
  busy: string
  /** The button that changes nothing. */
  keep?: string
  /** For what can't be undone easily. */
  risk?: boolean
  /** The list row this is about, for the focus afterwards. */
  row?: string
  check?: (values: FormValues) => FieldErrors
  send: (values: FormValues) => Promise<FormAnswer>
  onClose: () => void
  onDone?: () => void
  /** The fields. */
  children?: React.ReactNode
}) {
  const [opener] = useState(() => document.activeElement)
  const quiet = useRef<HTMLButtonElement>(null)
  const form = useForm({
    check,
    async send(values) {
      const answer = await send(values)
      if (answer) return answer
      onClose()
      onDone?.()
    },
  })
  const close = () => {
    if (!form.busy) onClose()
  }

  const Root = children ? Dialog.Root : AlertDialog.Root
  return (
    <Root open onOpenChange={close}>
      <DialogFrame
        // A press beside it closes it too, unless something was typed.
        onPressBeside={() => {
          if (!form.changed) close()
        }}
        initialFocus={children ? undefined : quiet}
        finalFocus={() => whereToGoOn(opener, row)}
      >
        <Form form={form}>
          <DialogTitle>{title}</DialogTitle>
          {text && <DialogText>{text}</DialogText>}
          {children}
          {note && (
            <p className="mt-3.5 flex gap-2 text-[12.5px]/4.5 text-pretty text-muted-foreground">
              <InfoCircleIcon className="size-4.25 shrink-0" />
              {note}
            </p>
          )}
          <FormProblem />
          <div className="mt-5 flex justify-end gap-2 phone:mt-5.5">
            <Button ref={quiet} size="dialog" onClick={close}>
              {keep}
            </Button>
            <Button
              type="submit"
              variant={risk ? "risk" : "strong"}
              size="dialog"
              busy={form.busy && busy}
            >
              {button}
            </Button>
          </div>
        </Form>
      </DialogFrame>
    </Root>
  )
}
