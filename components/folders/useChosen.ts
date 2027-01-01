import { useMemo, useState } from "react"

import { problemSolved, sayProblem } from "@/components/app/messages"
import { mostItems } from "@/lib/folders"

import { foldersCopy } from "./foldersCopy"
import type { Item } from "./items"

type Chosen = {
  ids: ReadonlySet<string>
  /** Where a choice with Shift starts */
  from?: string
}

const none: Chosen = { ids: new Set() }

/**
 * Several cards at once: with Ctrl, with Shift up to a card, or with the small box on
 * each. `where` is the place they are in: in another one nothing is chosen.
 */
export function useChosen(items: Item[], where: string) {
  const [state, setState] = useState({ where, chosen: none })
  if (state.where !== where) setState({ where, chosen: none })
  const { chosen } = state
  // What is gone meanwhile doesn't count any more.
  const now = useMemo(
    () => items.filter(({ id }) => chosen.ids.has(id)),
    [items, chosen]
  )

  function choose(id: string, upTo: boolean) {
    const at = items.findIndex((item) => item.id === id)
    const from = upTo ? items.findIndex((item) => item.id === chosen.from) : -1
    const ids = new Set(now.map((item) => item.id))
    if (from >= 0) {
      const [first, last] = at < from ? [at, from] : [from, at]
      for (const item of items.slice(first, last + 1)) ids.add(item.id)
    } else if (!ids.delete(id)) ids.add(id)
    if (ids.size > mostItems) return sayProblem(foldersCopy.chosen.most(mostItems))
    problemSolved()
    setState({ where, chosen: { ids, from: from >= 0 ? chosen.from : id } })
  }

  /** Before the card's own link hears of the click. */
  function onClickCapture(event: React.MouseEvent) {
    const target = event.target as Element
    const card = target.closest<HTMLElement>("[data-item]")
    const isBox = !!target.closest("[data-box]")
    if (!card || (!isBox && target.closest("button"))) return
    if (!isBox && !event.ctrlKey && !event.metaKey && !event.shiftKey) return
    event.preventDefault()
    event.stopPropagation()
    choose(card.dataset.item!, event.shiftKey)
  }

  return {
    chosen: now,
    isChosen: (id: string) => chosen.ids.has(id),
    letGo: () => setState({ where, chosen: none }),
    onClickCapture,
  }
}
