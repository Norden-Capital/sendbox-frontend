"use client"

import { memo } from "react"

import { emailsCopy } from "@/components/emails/emailsCopy"
import {
  CodeCircleIcon,
  GalleryIcon,
  type Icon,
  MinusIcon,
  MouseSquareIcon,
  ParagraphspacingIcon,
  RowHorizontalIcon,
  ShareIcon,
  SmallcapsIcon,
  TextalignJustifycenterIcon,
  TextIcon,
  VideoSquareIcon,
} from "@/components/icons/iconsax"
import type { Movable } from "@/lib/editor/change"
import { type NewBlock, newBlock, newColumns, newSection } from "@/lib/editor/newParts"
import type { Email } from "@/lib/email/model"
import {
  readyMadeAsEmail,
  readyMadeCategories,
  readyMadeIn,
} from "@/lib/email/modules/readyMade"
import { cn } from "@/lib/utils"

import { editorCopy } from "./editorCopy"
import { Fold } from "./fields/rows"
import { KeptGroup } from "./keptGroup"
import { Piece } from "./piece"
import type { Press } from "./useDrag"
import type { Kept } from "./useKept"

const { elements: copy, parts } = editorCopy

const block = (kind: NewBlock, Icon: Icon) => ({
  name: parts[kind],
  Icon,
  make: (): Movable => newBlock(kind),
})

const tiles: { name: string; Icon: Icon; make: () => Movable }[] = [
  block("text", TextIcon),
  block("heading", SmallcapsIcon),
  block("image", GalleryIcon),
  block("button", MouseSquareIcon),
  {
    name: editorCopy.columns,
    Icon: RowHorizontalIcon,
    make: () => newSection(newColumns([1, 1])),
  },
  block("spacer", ParagraphspacingIcon),
  block("divider", MinusIcon),
  block("social", ShareIcon),
  block("menu", TextalignJustifycenterIcon),
  block("video", VideoSquareIcon),
  block("html", CodeCircleIcon),
]

/** The sign of a block, by its name */
export const iconOf = (name: string) =>
  tiles.find((each) => each.name === name)?.Icon ?? RowHorizontalIcon

/** Each by itself on one line, as they are wide and low */
const flat = ["header", "footer"]
const sections = readyMadeCategories
  .filter((kind) => kind !== "full")
  .map((kind) => ({
    kind,
    name: emailsCopy.categories[kind],
    pieces: readyMadeIn(kind).map((each) => ({
      id: each.id,
      name: each.name,
      email: readyMadeAsEmail(each),
    })),
  }))

export type Folds = Readonly<Record<string, boolean>>

/** What makes something a thing to click and to drag */
export type Grab = (
  make: () => Movable,
  show: { name: string; Icon?: Icon; picture?: Email }
) => Pick<React.ComponentProps<"button">, "onPointerDown" | "onClick">

/** Everything that can be put into an email, with a click or by dragging */
export const Elements = memo(function Elements({
  folds,
  onFold,
  landing,
  held,
  press,
  onAdd,
  kept,
  keptRef,
}: {
  folds: Folds
  onFold: (name: string, open: boolean) => void
  /** A place in the email is waiting for something. */
  landing: boolean
  /** The name of what is being dragged from here */
  held?: string
  press: Press
  onAdd: (part: Movable) => void
  kept: Kept
  keptRef: React.Ref<HTMLElement>
}) {
  const grab: Grab = (make, show) => ({
    onPointerDown: (event) =>
      press(event, { part: make(), ...show }, () => onAdd(make())),
    // Without a pointer: the keyboard
    onClick: (event) => {
      if (!event.detail) onAdd(make())
    },
  })
  return (
    <>
      <p className="px-4.5 pt-3.5 pb-1 text-[13px]/4.5 text-muted-foreground">
        {landing ? copy.landing : copy.tip}
      </p>
      <div className="divide-y divide-part">
        <Fold
          label={copy.basic}
          open={folds.basic ?? true}
          onOpen={(open) => onFold("basic", open)}
        >
          <div className="grid grid-cols-3 gap-2 px-4.5 pb-4">
            {tiles.map(({ name, Icon, make }) => (
              <button
                key={name}
                type="button"
                {...grab(make, { name, Icon })}
                className={cn(
                  "flex h-21.75 cursor-grab touch-none flex-col items-center justify-center gap-2 rounded-[15px] bg-well text-[13px]/4 text-ink outline-offset-2 outline-ring hover:bg-raised focus-visible:outline-2",
                  held === name && "opacity-40"
                )}
              >
                <Icon className="size-6.25 text-icon" />
                {name}
              </button>
            ))}
          </div>
        </Fold>
        {!!kept.total && (
          <KeptGroup
            ref={keptRef}
            kept={kept}
            open={!!folds.kept}
            onOpen={(open) => onFold("kept", open)}
            held={held}
            grab={grab}
          />
        )}
        {sections.map(({ kind, name, pieces }) => (
          <Fold
            key={kind}
            label={name}
            count={pieces.length}
            open={!!folds[kind]}
            onOpen={(open) => onFold(kind, open)}
          >
            <ul
              className={cn(
                "grid gap-x-2.5 gap-y-3.5 px-4.5 pb-4.5",
                flat.includes(kind) ? "grid-cols-1" : "grid-cols-2"
              )}
            >
              {pieces.map(({ id, name, email }) => (
                <li key={id} className="min-w-0">
                  <button
                    type="button"
                    {...grab(() => structuredClone(email.stripes[0]), {
                      name,
                      picture: email,
                    })}
                    className={cn(
                      "group block w-full cursor-grab touch-none rounded-xl text-left outline-none",
                      held === name && "opacity-40"
                    )}
                  >
                    <Piece
                      email={email}
                      name={name}
                      width={flat.includes(kind) ? 324 : 157}
                      most={flat.includes(kind) ? undefined : 150}
                      className={pointed}
                    />
                    <span className="mt-1.75 block truncate text-[13px]/4.25">
                      {name}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </Fold>
        ))}
      </div>
    </>
  )
})

/** The line around a picture that somebody points at */
export const pointed =
  "group-hover:shadow-[0_0_0_3px_var(--aim)] group-focus-visible:shadow-[0_0_0_3px_var(--aim)]"
