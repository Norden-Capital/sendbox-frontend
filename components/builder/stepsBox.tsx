"use client"

import { useRef } from "react"

import { Hint } from "@/components/app/hint"
import { editorCopy } from "@/components/editor/editorCopy"

import { builderCopy } from "./builderCopy"
import { HistoryMenu, type Steps } from "./historyMenu"
import { isMac } from "./keys"
import { RedoIcon, UndoIcon } from "./switchIcons"

/** What happened to the email, and back and forward in it. */
export function StepsBox({
  history,
  onUndo,
  onRedo,
  onGoTo,
}: {
  history: Steps | undefined
  onUndo: () => void
  onRedo: () => void
  onGoTo: (step: number) => void
}) {
  const box = useRef<HTMLDivElement>(null)
  const { now, steps } = history ?? { now: 0, steps: [] }
  const keys = builderCopy.keys[isMac() ? "mac" : "others"]
  return (
    <div
      ref={box}
      role="group"
      aria-label={editorCopy.steps}
      className="button-box steps-box"
    >
      <HistoryMenu history={history} anchor={box} onGoTo={onGoTo} />
      {(
        [
          ["undo", UndoIcon, onUndo, now > 0],
          ["redo", RedoIcon, onRedo, now < steps.length - 1],
        ] as const
      ).map(([name, Icon, run, on]) => (
        <Hint
          key={name}
          text={`${editorCopy[name]} (${keys[name]})`}
          side="top"
          aria-label={editorCopy[name]}
          // Not "disabled": after the last step, the keyboard would lose its place.
          aria-disabled={!on || undefined}
          onClick={() => on && run()}
          className="box-button w-11"
          render={<button type="button" />}
        >
          <Icon />
        </Hint>
      ))}
    </div>
  )
}
