"use client"

import { Menu } from "@base-ui/react/menu"
import { useRef, useState } from "react"

import { useDates } from "@/components/app/dates"
import { useFrame } from "@/components/app/frameContext"
import { Hint } from "@/components/app/hint"
import { editorCopy } from "@/components/editor/editorCopy"
import type { History } from "@/lib/editor/history"

import { HistoryIcon } from "./switchIcons"

const copy = editorCopy.history

/** What happened to the email, by its names */
export type Steps = History<unknown, string>

/**
 * Everything that happened, the newest first. A click goes back to that point, or
 * forward again. The list stays open, so that people can look at several.
 */
export function HistoryMenu({
  history,
  anchor,
  onGoTo,
}: {
  history: Steps | undefined
  /** The list opens above this, and begins where it begins. */
  anchor: React.RefObject<HTMLElement | null>
  onGoTo: (step: number) => void
}) {
  const { popups } = useFrame()
  const dates = useDates()
  const [open, setOpen] = useState(false)
  const now = useRef<HTMLDivElement>(null)
  return (
    <Menu.Root
      modal={false}
      open={open}
      onOpenChange={setOpen}
      // Where people are, if it is far down
      onOpenChangeComplete={(open) =>
        open && now.current?.scrollIntoView({ block: "nearest" })
      }
    >
      <Hint
        text={copy.open}
        side="top"
        off={open}
        aria-label={copy.open}
        className="box-button w-11"
        render={<Menu.Trigger disabled={!history} />}
      >
        <HistoryIcon />
      </Hint>
      <Menu.Portal container={popups}>
        <Menu.Positioner
          anchor={anchor}
          side="top"
          align="start"
          sideOffset={8}
          collisionPadding={8}
          className="z-50 outline-none"
        >
          <Menu.Popup className="flyout w-72 p-1.25">
            <p className="flex items-center justify-between px-2.5 pt-1.5 pb-2 text-[13.5px]/5 text-ink">
              {copy.open}
              <span className="text-[12px]/5 text-muted-foreground">{copy.hint}</span>
            </p>
            <Menu.RadioGroup
              value={history?.now}
              onValueChange={onGoTo}
              className="max-h-72 overflow-y-auto"
            >
              {history?.steps
                .map(({ name, at }, step) => (
                  <Menu.RadioItem
                    key={step}
                    ref={step === history.now ? now : undefined}
                    value={step}
                    closeOnClick={false}
                    data-undone={step > history.now || undefined}
                    className="group flex h-9 cursor-pointer items-center justify-between gap-3 rounded-[9px] px-2.5 text-[13.5px]/5 text-ink outline-none select-none aria-checked:chosen data-highlighted:not-aria-checked:bg-hover data-undone:text-muted-foreground"
                  >
                    <span className="truncate">{name}</span>
                    <time className="text-[12px]/5 text-muted-foreground group-aria-checked:text-current">
                      {dates.time(new Date(at).toISOString())}
                    </time>
                  </Menu.RadioItem>
                ))
                .reverse()}
            </Menu.RadioGroup>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}
