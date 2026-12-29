import { Button } from "@/components/ui/button"
import type { FormHandle } from "@/components/app/form"

import { accountCopy } from "./accountCopy"

/** The look of each part of the page. */
export const box =
  "rounded-[18px] border bg-card px-4.25 pt-3.75 pb-4.25 shadow-card"

export function BoxHeader({
  title,
  lead,
  children,
}: {
  title: string
  lead: string
  children?: React.ReactNode
}) {
  return (
    <header className="flex items-start justify-between gap-3">
      <div>
        <h2 className="text-[14.5px]/5 font-semibold tracking-[-0.015em] text-ink">
          {title}
        </h2>
        <p className="text-[12.5px]/4.5 text-muted-foreground">{lead}</p>
      </div>
      {children}
    </header>
  )
}

/** The end of a form. Its button turns white as soon as there is something to save. */
export function SaveRow({
  form,
  button,
  noteId,
  note,
}: {
  form: FormHandle
  button: string
  noteId?: string
  note?: string
}) {
  return (
    <div className="mt-3.5 flex items-center justify-between gap-3">
      <p
        id={noteId}
        className="text-[12px]/4.25 text-muted-foreground tabular-nums"
      >
        {note}
      </p>
      <Button
        type="submit"
        size="small"
        variant={form.changed ? "strong" : "normal"}
        busy={form.busy && accountCopy.saving}
      >
        {button}
      </Button>
    </div>
  )
}
