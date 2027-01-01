"use client"

import { Dialog } from "@base-ui/react/dialog"
import { useId, useRef, useState } from "react"

import { api } from "@/components/app/api"
import { appCopy } from "@/components/app/appCopy"
import { dialogButton } from "@/components/app/dialog"
import { useFrame } from "@/components/app/frameContext"
import { Hint } from "@/components/app/hint"
import { problemText } from "@/components/app/problems"
import { WindowBox } from "@/components/app/window"
import { TickCircleIcon } from "@/components/icons/iconsax"
import type { ApiError } from "@/lib/apiResult"
import type { Work } from "@/lib/designs"
import { exportEmail } from "@/lib/email/export"

import { builderCopy } from "./builderCopy"
import { useTooLong } from "./longNote"
import { SendIcon } from "./switchIcons"

const copy = builderCopy.testing

/** Asks for one address, and sends the email there as it is on the page now. */
export function TestWindow({ work }: { work: Work | undefined }) {
  const [open, setOpen] = useState(false)
  const [sending, setSending] = useState(false)
  const field = useRef<HTMLInputElement>(null)
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(open) => {
        if (!sending) setOpen(open)
      }}
    >
      <Hint
        text={copy.title}
        side="bottom"
        off={open}
        aria-label={copy.title}
        className="box-button w-11"
        render={<Dialog.Trigger disabled={!work} />}
      >
        <SendIcon />
      </Hint>
      <WindowBox
        title={copy.title}
        initialFocus={field}
        className="w-100 rounded-[20px] bg-(--dialog) px-7 pt-6 pb-6 [--popup-line:transparent]"
        titleClassName="pr-8 text-[19px]/6.5"
      >
        {work && (
          <Form work={work} field={field} sending={sending} onSending={setSending} />
        )}
      </WindowBox>
    </Dialog.Root>
  )
}

function Form({
  work,
  field,
  sending,
  onSending,
}: {
  work: Work
  field: React.RefObject<HTMLInputElement | null>
  sending: boolean
  onSending: (sending: boolean) => void
}) {
  const { name, email } = work
  const tooLong = useTooLong(work)
  const id = useId()
  const [to, setTo] = useState(useFrame().me.email)
  const [problem, setProblem] = useState<string>()
  const [sentTo, setSentTo] = useState<string>()

  async function send() {
    if (sending) return
    setProblem(undefined)
    onSending(true)
    const answer = await api.post("/api/test-emails", {
      to,
      subject: name,
      // What people really get, and not the preview
      html: exportEmail(email, name, location.origin).html,
    })
    onSending(false)
    if (answer.ok) return setSentTo(to.trim())
    setProblem(textOf(answer.error))
    field.current?.focus()
  }

  if (sentTo) {
    return (
      <>
        <p role="status" className="mt-4 flex items-start gap-2.5 text-[14.5px]/5.5">
          <TickCircleIcon className="mt-px size-5 shrink-0 text-icon" />
          <span className="min-w-0 break-words text-ink">{copy.sentTo(sentTo)}</span>
        </p>
        <div className="mt-5 flex">
          {/* The button that was pressed is gone. */}
          <Dialog.Close autoFocus className={dialogButton("strong")}>
            {copy.done}
          </Dialog.Close>
        </div>
      </>
    )
  }
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        void send()
      }}
    >
      <label htmlFor={`${id}-to`} className="mt-4 block">
        {copy.to}
      </label>
      <input
        ref={field}
        id={`${id}-to`}
        type="email"
        inputMode="email"
        value={to}
        readOnly={sending}
        maxLength={254}
        aria-invalid={problem ? true : undefined}
        aria-describedby={problem && `${id}-wrong`}
        onFocus={(event) => event.target.select()}
        onChange={(event) => {
          setTo(event.target.value)
          setProblem(undefined)
        }}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        className="mt-1.5 h-10 w-full rounded-xl bg-well px-3 text-[14.5px]/5 text-ink inset-ring inset-ring-(--well-line) outline-ring focus:outline-2 aria-invalid:inset-ring-2 aria-invalid:inset-ring-(--wrong)"
      />
      {problem && (
        <p
          id={`${id}-wrong`}
          role="alert"
          className="mt-1.5 text-[12.5px]/4.25 text-(--wrong)"
        >
          {problem}
        </p>
      )}
      {tooLong && (
        <p className="mt-3 text-[12.5px]/4.25 text-muted-foreground">{tooLong}</p>
      )}
      <div className="mt-5 flex gap-3">
        <button
          type="submit"
          aria-disabled={sending || undefined}
          className={dialogButton("strong")}
        >
          {sending ? copy.sending : copy.send}
        </button>
        <Dialog.Close
          aria-disabled={sending || undefined}
          className={dialogButton("quiet")}
        >
          {copy.cancel}
        </Dialog.Close>
      </div>
    </form>
  )
}

function textOf(error: ApiError) {
  const { to, html } = error.errors ?? {}
  if (to) return appCopy.fields.email[to] ?? appCopy.fields.email.INVALID
  if (html === "TOO_LONG" || error.status === 413) return copy.tooBig
  if (error.code === "TEST_NOT_SENT") return copy.notSent
  if (error.code === "TOO_MANY_ATTEMPTS") return copy.tooMany(error.retryAfter)
  return problemText(error)
}
