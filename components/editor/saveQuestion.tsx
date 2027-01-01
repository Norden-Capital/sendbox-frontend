import { AlertDialog } from "@base-ui/react/alert-dialog"

import { DialogBox, dialogButton } from "@/components/app/dialog"
import type { SaveProblem } from "@/lib/editor/saving"

import { editorCopy } from "./editorCopy"

const copy = editorCopy.save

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
