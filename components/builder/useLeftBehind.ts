import { useEffect } from "react"

import { lowerFirst, useDates } from "@/components/app/dates"
import { sayDone, sayUntil } from "@/components/app/messages"
import { throwAway } from "@/lib/editor/drafts"
import { useLatest } from "@/lib/useLatest"

import { builderCopy } from "./builderCopy"
import type { Again, Undo } from "./builderScreen"
import type { Opened } from "./openEmail"

const copy = builderCopy.left

/**
 * Says what is open when it isn't what the server has, and what else there is. It goes
 * with the first change: from then on, it is the work of who is here now.
 */
export function useLeftBehind({
  opened,
  undo,
  off,
  onThrowAway,
  onOpenAgain,
}: {
  opened: Opened | undefined
  undo?: Undo
  /** Somebody has changed or saved it. */
  off: boolean
  /** Of what is open. Gives back how to have it again. */
  onThrowAway: () => () => void
  onOpenAgain: (how?: Again) => void
}) {
  const dates = useDates()
  const say = useLatest(({ draft, others: [other] = [], saved }: Opened) => {
    const back = undo && {
      name: copy.undo,
      onClick() {
        undo.putBack()
        onOpenAgain({ show: undo.key })
      },
    }
    const show = other && {
      name: draft ? copy.showOther : copy.show,
      onClick: () => onOpenAgain({ show: other.key }),
    }
    const at = other && lowerFirst(dates.dayAndTime(new Date(other.at).toISOString()))
    if (draft) {
      const away = {
        name: copy.throwAway,
        onClick: () =>
          onOpenAgain({ undo: { key: draft.key, putBack: onThrowAway() } }),
      }
      const words = saved ? copy.changes : copy.whole
      const text = [back && copy.gone, words, at && !back && copy.other(at)]
      // After throwing one away, first of all it can come back.
      return sayUntil(text.filter(Boolean).join(" "), [back ?? show, away])
    }
    if (other) {
      const away = {
        name: copy.throwAway,
        // Undo only offers it again.
        onClick: () => onOpenAgain({ undo: { putBack: throwAway(other.key) } }),
      }
      return sayUntil(back ? `${copy.gone} ${copy.older(at)}` : copy.older(at), [
        back ?? show,
        away,
      ])
    }
    if (back) return sayDone(copy.gone, back)
  })
  useEffect(() => {
    if (opened && !off) return say(opened)
  }, [opened, off, say])
}
