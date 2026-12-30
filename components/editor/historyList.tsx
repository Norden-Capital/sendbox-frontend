"use client"

import { Menu } from "@base-ui/react/menu"
import { useRef } from "react"

import { useDates } from "@/components/app/dates"
import { useFrame } from "@/components/app/frameContext"
import { Hint } from "@/components/app/hint"
import {
  ClockIcon,
  CodeCircleIcon,
  ColorSwatchIcon,
  CopyIcon,
  DocumentTextIcon,
  GalleryIcon,
  type Icon,
  Link2Icon,
  MenuIcon,
  MobileIcon,
  MonitorIcon,
  MouseSquareIcon,
  ParagraphspacingIcon,
  RowHorizontalIcon,
  ShareIcon,
  SmallcapsIcon,
  TextalignJustifycenterIcon,
  TextalignLeftIcon,
  TextIcon,
  TopBottomGridIcon,
  TrashIcon,
  VideoSquareIcon,
} from "@/components/icons/iconsax"

import { editorCopy, type PartName } from "./editorCopy"
import { iconOf } from "./elements"
import type { Editor } from "./useEditor"

const { did, history: copy, parts } = editorCopy

/** The sign of every step, by its name */
const icons = new Map<string, Icon>([
  [did.opened, TopBottomGridIcon],
  [did.replaced, TopBottomGridIcon],
  [did.page, DocumentTextIcon],
  [did.wrote, TextIcon],
  [did.kind, SmallcapsIcon],
  [did.letters, SmallcapsIcon],
  [did.columns, RowHorizontalIcon],
  [did.widths, RowHorizontalIcon],
  [did.phone, MobileIcon],
  [did.showOn, MonitorIcon],
  [did.picture, GalleryIcon],
  [did.alt, GalleryIcon],
  [did.pictureRemoved, TrashIcon],
  [did.videoLink, VideoSquareIcon],
  [did.link, Link2Icon],
  [did.menu, TextalignJustifycenterIcon],
  [did.networks, ShareIcon],
  [did.color, ColorSwatchIcon],
  [did.look, MouseSquareIcon],
  [did.size, SmallcapsIcon],
  [did.width, RowHorizontalIcon],
  [did.corners, MouseSquareIcon],
  [did.align, TextalignLeftIcon],
  [did.space, ParagraphspacingIcon],
  [did.html, CodeCircleIcon],
  ...(Object.keys(parts) as PartName[]).flatMap((part): [string, Icon][] => [
    [did.added(part), iconOf(parts[part])],
    [did.moved(part), MenuIcon],
    [did.copied(part), CopyIcon],
    [did.removed(part), TrashIcon],
  ]),
])

/**
 * Everything that happened, the newest first. A click goes back to that point, or
 * forward again: the list stays open, so that people can look at several.
 */
export function HistoryList({
  editor,
  beside,
}: {
  editor: Editor
  /** The bar that the list stands on */
  beside: React.RefObject<HTMLElement | null>
}) {
  const { popups } = useFrame()
  const dates = useDates()
  const list = useRef<HTMLDivElement>(null)
  const { steps, now } = editor.history
  return (
    <Menu.Root
      modal={false}
      onOpenChange={(open) => {
        if (!open) return
        // Where people are, if it is far down
        requestAnimationFrame(() =>
          list.current
            ?.querySelector("[aria-checked=true]")
            ?.scrollIntoView({ block: "nearest" })
        )
      }}
    >
      <Hint
        text={copy.open}
        aria-label={copy.open}
        className="grid size-7.5 cursor-pointer place-items-center rounded-[9px] text-icon outline-ring hover:bg-hover focus-visible:outline-2 data-popup-open:bg-hover [&_svg]:size-4.5"
        render={<Menu.Trigger />}
      >
        <ClockIcon />
      </Hint>
      <Menu.Portal container={popups}>
        <Menu.Positioner
          anchor={beside}
          side="top"
          align="start"
          sideOffset={2}
          collisionPadding={8}
          className="z-50 outline-none"
        >
          <Menu.Popup className="flyout w-78 p-1.5">
            <p className="flex items-center justify-between px-2.5 pt-2 pb-2.5 text-[14.5px]/5 text-ink">
              {copy.open}
              <span className="text-xs/4 text-muted-foreground">{copy.hint}</span>
            </p>
            <Menu.RadioGroup
              ref={list}
              value={now}
              onValueChange={(step) => editor.goTo(step as number)}
              className="max-h-75 overflow-y-auto"
            >
              {steps
                .map(({ name, at }, step) => {
                  const Sign = icons.get(name) ?? DocumentTextIcon
                  return (
                    <Menu.RadioItem
                      key={step}
                      value={step}
                      closeOnClick={false}
                      className="group flex h-10.5 cursor-pointer items-center gap-2.5 rounded-[10px] px-2.5 text-[13.5px]/5 text-ink outline-none aria-checked:chosen data-highlighted:not-aria-checked:bg-hover data-undone:text-muted-foreground"
                      data-undone={step > now ? "" : undefined}
                    >
                      <Sign className="size-4.75 shrink-0 text-icon group-aria-checked:text-current group-data-undone:opacity-50" />
                      <span className="flex-1 truncate">{name}</span>
                      <time className="text-xs/4 text-muted-foreground group-aria-checked:text-current">
                        {dates.time(new Date(at).toISOString())}
                      </time>
                    </Menu.RadioItem>
                  )
                })
                .reverse()}
            </Menu.RadioGroup>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}
