"use client"

import { Popover } from "@base-ui/react/popover"
import { useState } from "react"

import { useFrame } from "@/components/app/frameContext"
import { Hint } from "@/components/app/hint"
import { Link2Icon, TextBoldIcon, TextItalicIcon, TextUnderlineIcon } from "@/components/icons/iconsaxLinear"
import type { TextBarPlace } from "@/lib/editor/barPlaces"
import type { Box } from "@/lib/editor/dropPlaces"
import type { Look } from "@/lib/editor/words"
import type { Color } from "@/lib/email/model"
import { cn } from "@/lib/utils"

import { editorCopy } from "./editorCopy"
import { ColorWindow, type OnColor, Swatch } from "./fields/colorField"
import { LinkField } from "./fields/words"
import { Bar } from "./partBars"

/** It is always the same, so its place is known before it is drawn. In px. */
export const textBarSize = { width: 177, height: 38 }

const looks = [
  { look: "bold", Icon: TextBoldIcon },
  { look: "italic", Icon: TextItalicIcon },
  { look: "underline", Icon: TextUnderlineIcon },
] as const

export type TextLook = (typeof looks)[number]["look"]

const button =
  "set-cell grid size-7.5 shrink-0 cursor-pointer place-items-center rounded-[9px] text-icon outline-ring hover:bg-hover focus-visible:outline-2 aria-pressed:chosen data-popup-open:bg-hover [&_svg]:size-4.5"

/** The text keeps the keyboard and what is selected in it. */
const keep = (event: React.SyntheticEvent) => event.preventDefault()

export function TextBar({
  place,
  text,
  look,
  onLook,
  color,
  onColor,
  link,
  onLinkOpen,
  onLink,
  field,
}: {
  place: TextBarPlace
  /** Where the text is */
  text: Box
  /** What the selected words have in common */
  look: Look
  onLook: (name: TextLook) => void
  color: Color
  onColor: OnColor
  link: string
  /** Before anything changes */
  onLinkOpen: () => void
  /** Nothing takes it out. */
  onLink: (link?: string) => void
  field: React.RefObject<HTMLElement | null>
}) {
  const { popups } = useFrame()
  const { wordsColor, wordsLink } = editorCopy
  const [linking, setLinking] = useState(false)
  return (
    <Bar
      aria-label={editorCopy.write}
      place={place}
      along={place.how === "edge" ? text : undefined}
    >
      {looks.map(({ look: name, Icon }) => (
        <Hint
          key={name}
          text={editorCopy.looks[name]}
          aria-label={editorCopy.looks[name]}
          aria-pressed={!!look[name]}
          onPointerDown={keep}
          onMouseDown={keep}
          onClick={() => onLook(name)}
          className={button}
          render={<button type="button" />}
        >
          <Icon />
        </Hint>
      ))}
      <span aria-hidden className="set-line mx-1 h-5 w-px bg-line" />
      <ColorWindow
        label={wordsColor}
        value={color}
        onChange={onColor}
        keepFocus
        trigger={
          <Hint
            text={wordsColor}
            aria-label={wordsColor}
            onPointerDown={keep}
            onMouseDown={keep}
            className={button}
            render={<Popover.Trigger />}
          >
            <Swatch color={color} className="size-4.5 rounded-md" />
          </Hint>
        }
      />
      <Popover.Root
        open={linking}
        onOpenChange={(open) => {
          if (open) onLinkOpen()
          setLinking(open)
        }}
      >
        <Hint
          text={wordsLink.open}
          off={linking}
          aria-label={wordsLink.open}
          onPointerDown={keep}
          onMouseDown={keep}
          data-on={!!link || undefined}
          className={cn(button, link && "chosen")}
          render={<Popover.Trigger />}
        >
          <Link2Icon />
        </Hint>
        <Popover.Portal container={popups}>
          <Popover.Positioner
            sideOffset={8}
            align="end"
            collisionPadding={8}
            className="z-50"
          >
            <Popover.Popup
              aria-label={wordsLink.open}
              finalFocus={field}
              onKeyDown={(event) => {
                if (event.key === "Enter") setLinking(false)
              }}
              className="flyout grid w-75 gap-2 bg-(--dialog) p-3.5"
            >
              <span className="text-[13.5px]/5">{wordsLink.label}</span>
              <LinkField
                label={wordsLink.label}
                value={link}
                onChange={(link) => onLink(link || undefined)}
              />
              {link && (
                <button
                  type="button"
                  onClick={() => {
                    onLink()
                    setLinking(false)
                  }}
                  className="-mx-1 w-max cursor-pointer rounded-md px-1 text-[13px]/5 text-muted-foreground underline underline-offset-3 outline-ring hover:text-ink focus-visible:outline-2"
                >
                  {wordsLink.remove}
                </button>
              )}
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </Bar>
  )
}
