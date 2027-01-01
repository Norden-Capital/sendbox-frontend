"use client"

import { memo } from "react"

import { editorCopy } from "@/components/editor/editorCopy"
import { iconOf } from "@/components/editor/elements"
import { Wedge } from "@/components/editor/fields/rows"
import { PartButtons } from "@/components/editor/partButtons"
import type { Icon } from "@/components/icons/iconsax"
import { TopBottomGridIcon } from "@/components/icons/iconsaxLinear"
import { type Part, pathText } from "@/lib/editor/parts"
import { lineKey, ownName } from "@/lib/editor/tree"
import { cn } from "@/lib/utils"

import { builderCopy } from "./builderCopy"
import { Scroller } from "./scroller"
import { lineId, type useStructure } from "./useStructure"

const copy = builderCopy.structure

/**
 * The email as a list, on the left over the page. It floats like the panel, and ends
 * above the box with the steps.
 */
export function Structure({
  ref,
  waits,
  off,
  ...list
}: {
  ref: React.Ref<HTMLElement>
  /** There is no email yet. */
  waits: boolean
  /** It is away, as the email is only looked at. */
  off: boolean
} & ReturnType<typeof useStructure>["onList"]) {
  return (
    <aside
      ref={ref}
      aria-label={copy.title}
      inert={waits || off}
      data-open={!off || undefined}
      data-waits={waits || undefined}
      className="sheet side-sheet structure-sheet"
    >
      <h2 className="structure-heading">{copy.title}</h2>
      <div className="min-h-0 flex-1">
        {!waits &&
          (list.lines.length ? (
            <List {...list} />
          ) : (
            <p className="set-tip mr-1.5">{copy.empty}</p>
          ))}
      </div>
    </aside>
  )
}

function List({
  editor,
  lines,
  open,
  active,
  marked,
  isAround,
  drag,
  scroller,
  list,
  isHidden,
  fold,
  take,
  point,
  onKeyDown,
}: ReturnType<typeof useStructure>["onList"]) {
  const held = drag?.from && pathText(drag.from)
  return (
    <Scroller ref={scroller} label={copy.title}>
      <div className="set-body">
        <ul
          ref={list}
          role="tree"
          aria-label={copy.title}
          tabIndex={0}
          aria-activedescendant={lines[active] && lineId(lines[active].path)}
          onKeyDown={onKeyDown}
          onPointerLeave={() => point(undefined)}
          // A button that was pressed is gone with its line. The keys go on here.
          onClick={({ currentTarget, target }) => {
            if ((target as Element).closest("button")) {
              currentTarget.focus({ preventScroll: true })
            }
          }}
          className="tree relative outline-none"
        >
          {lines.map((line, at) => {
            const key = lineKey(line)
            return (
              <TreeLine
                key={key}
                id={key}
                part={line.part}
                Icon={signOf(line.part)}
                level={line.level}
                column={line.column}
                place={line.place}
                count={line.count}
                open={line.opens ? open.has(line.path[0]) : undefined}
                active={at === active}
                mark={at !== marked ? undefined : isAround ? "around" : "own"}
                pale={isHidden(line.path)}
                held={!!held && (key === held || key.startsWith(`${held}.`))}
                fold={fold}
                take={take}
                point={point}
              >
                {at === marked && !isAround && !drag && (
                  <PartButtons
                    editor={editor}
                    path={line.path}
                    few
                    className="[&_svg]:size-4"
                  />
                )}
              </TreeLine>
            )
          })}
          {drag?.place && (
            <li
              role="presentation"
              className={cn("tree-place", drag.place.area && "tree-place-into")}
              style={drag.place.mark}
            />
          )}
        </ul>
      </div>
    </Scroller>
  )
}

/** As in Elements, where only whole sections have no sign */
const signOf = (part: Part) =>
  part.type === "stripe" ? TopBottomGridIcon : iconOf(editorCopy.nameOf(part))

const TreeLine = memo(function TreeLine({
  id,
  part,
  Icon,
  level,
  column,
  place,
  count,
  open,
  active,
  mark,
  pale,
  held,
  fold,
  take,
  point,
  children,
}: {
  /** Its path */
  id: string
  part: Part
  Icon: Icon
  level: number
  column?: number
  place: number
  count: number
  /** Only of a section that has something in it */
  open?: boolean
  /** The keyboard is here. */
  active: boolean
  /** It is selected, or what is selected lies in it. */
  mark?: "own" | "around"
  /** It isn't shown on this screen. */
  pale: boolean
  held: boolean
  fold: (section: number) => void
  take: (event: React.PointerEvent, id: string) => void
  point: (id: string | undefined) => void
  /** What can be done with it */
  children: React.ReactNode
}) {
  const kind = editorCopy.nameOf(part)
  const own = ownName(part)
  const name = column ? copy.column(column) : own || kind
  return (
    <li
      id={`line-${id}`}
      role="treeitem"
      aria-level={level}
      aria-posinset={place}
      aria-setsize={count}
      aria-expanded={open}
      aria-selected={mark === "own"}
      aria-label={own ? `${kind}: ${own}` : name}
      data-level={level}
      data-active={active || undefined}
      data-mark={mark}
      data-pale={pale || undefined}
      data-held={held || undefined}
      onPointerDown={(event) => take(event, id)}
      onPointerEnter={() => point(id)}
      className="tree-line"
    >
      {open === undefined ? (
        level === 1 && <span className="w-4 shrink-0" />
      ) : (
        <span
          aria-hidden
          onPointerDown={(event) => event.stopPropagation()}
          onClick={() => fold(Number(id))}
          className="-my-1 -ml-1 grid h-8 w-5 shrink-0 cursor-pointer place-items-center"
        >
          <Wedge
            className={cn(
              "size-3.5 transition-[rotate] duration-150",
              !open && "rotate-180"
            )}
          />
        </span>
      )}
      <Icon className="size-4.25 shrink-0 text-icon" />
      <span className="min-w-0 flex-1 truncate">{name}</span>
      {children && (
        <span
          className="-mr-1.5 flex shrink-0"
          onPointerDown={(event) => event.stopPropagation()}
        >
          {children}
        </span>
      )}
    </li>
  )
})
