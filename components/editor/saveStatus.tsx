import { AlertDialog } from "@base-ui/react/alert-dialog"

import { DialogBox, dialogButton } from "@/components/app/dialog"
import { TickCircleIcon } from "@/components/icons/iconsax"
import type { SaveProblem, SaveState } from "@/lib/editor/saving"

import { editorCopy } from "./editorCopy"

const copy = editorCopy.save

/** Below the name */
export function SaveStatus({
  state,
  onAgain,
}: {
  state: SaveState
  onAgain: () => void
}) {
  return (
    <div className="flex items-center gap-1 text-xs/3.75 text-muted-foreground">
      {state === "saved" && <TickCircleIcon className="size-3.25 text-icon" />}
      <span role="status">{copy.states[state]}</span>
      {state === "failed" && (
        <button
          type="button"
          onClick={onAgain}
          className="cursor-pointer rounded-sm px-1 text-ink underline underline-offset-2 outline-ring hover:bg-hover focus-visible:outline-2"
        >
          {copy.again}
        </button>
      )}
    </div>
  )
}

/** Somebody else was there. Only the person can say what becomes of their work. */
export function SaveQuestion({
  problem,
  onKeep,
  onLetGo,
}: {
  problem?: SaveProblem
  /** Saves it as a new email. */
  onKeep: () => void
  onLetGo: () => void
}) {
  const words = problem?.error.status === 404 ? copy.deleted : copy.changed
  return (
    <AlertDialog.Root
      open={!!problem?.needs}
      // Only the two answers close it.
      onOpenChange={(_, details) => details.cancel()}
    >
      <DialogBox title={words.title} text={words.text}>
        <button type="button" onClick={onKeep} className={dialogButton("strong")}>
          {words.keep}
        </button>
        <button type="button" onClick={onLetGo} className={dialogButton("quiet")}>
          {words.letGo}
        </button>
      </DialogBox>
    </AlertDialog.Root>
  )
}
