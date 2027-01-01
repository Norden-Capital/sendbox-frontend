"use client"

import { Dialog } from "@base-ui/react/dialog"
import { useId, useRef, useState } from "react"

import { dialogButton } from "@/components/app/dialog"
import { WindowBox } from "@/components/app/window"
import type { ApiResult } from "@/lib/apiResult"
import { longestName } from "@/lib/designs"
import type { Folder } from "@/lib/folders"

import { foldersCopy } from "./foldersCopy"
import { nameProblem } from "./items"

const copy = foldersCopy.name

export const smallWindow =
  "w-105 rounded-[20px] bg-(--dialog) px-7 pt-6 pb-6 [--popup-line:transparent]"
export const smallWindowTitle = "truncate pr-8 text-[19px]/6.5"

export const nameField =
  "h-10 w-full min-w-0 rounded-xl bg-well px-3 text-[14.5px]/5 text-ink inset-ring inset-ring-(--well-line) outline-ring focus:outline-2 aria-invalid:inset-ring-2 aria-invalid:inset-ring-(--wrong)"

/** Asks for the name of a new folder, or for another one of `folder`. */
export function NameWindow({
  folder,
  open,
  onName,
  onDone,
  onClose,
}: {
  folder?: Folder
  open: boolean
  onName: (name: string) => Promise<ApiResult<Folder>>
  onDone: (folder: Folder) => void
  onClose: () => void
}) {
  const field = useRef<HTMLInputElement>(null)
  return (
    <Dialog.Root open={open} onOpenChange={(open) => !open && onClose()}>
      <WindowBox
        title={folder ? copy.renameTitle : foldersCopy.newFolder}
        initialFocus={field}
        className={smallWindow}
        titleClassName={smallWindowTitle}
      >
        <Form folder={folder} field={field} onName={onName} onDone={onDone} />
      </WindowBox>
    </Dialog.Root>
  )
}

function Form({
  folder,
  field,
  onName,
  onDone,
}: {
  folder?: Folder
  field: React.RefObject<HTMLInputElement | null>
} & Pick<React.ComponentProps<typeof NameWindow>, "onName" | "onDone">) {
  const id = useId()
  const [name, setName] = useState(folder?.name ?? "")
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string>()

  async function save() {
    if (busy) return
    if (!name.trim()) {
      setProblem(foldersCopy.names.REQUIRED)
      return field.current?.focus()
    }
    setBusy(true)
    setProblem(undefined)
    const answer = await onName(name.trim())
    setBusy(false)
    if (answer.ok) return onDone(answer.data)
    setProblem(nameProblem(answer.error))
    field.current?.focus()
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        void save()
      }}
    >
      <label htmlFor={`${id}-name`} className="mt-4 block">
        {copy.label}
      </label>
      <input
        ref={field}
        id={`${id}-name`}
        value={name}
        maxLength={longestName}
        autoComplete="off"
        aria-invalid={problem ? true : undefined}
        aria-describedby={problem && `${id}-wrong`}
        onFocus={(event) => event.target.select()}
        onChange={(event) => {
          setName(event.target.value)
          setProblem(undefined)
        }}
        className={`mt-1.5 ${nameField}`}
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
      <div className="mt-5 flex gap-3">
        <button
          type="submit"
          aria-disabled={busy || undefined}
          className={dialogButton("strong")}
        >
          {folder
            ? busy
              ? copy.saving
              : copy.save
            : busy
              ? copy.creating
              : copy.create}
        </button>
        <Dialog.Close className={dialogButton("quiet")}>{copy.cancel}</Dialog.Close>
      </div>
    </form>
  )
}
