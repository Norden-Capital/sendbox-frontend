"use client"

import { useEffect, useState } from "react"

import { ArrowDown02Icon, ArrowUp02Icon } from "@/components/icons/iconsax"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { appCopy } from "./appCopy"

type Sorting = { by: string; down: boolean }

export type Column<T> = {
  key: string
  title: string
  /** Can be sorted by this column, under its key. */
  sorts?: boolean
  /** Any CSS width. The columns without one share what is left. */
  width?: string
  /** For columns that leave the table on narrower windows. */
  className?: string
  cell: (row: T) => React.ReactNode
  /** How long the grey line is while loading, in percent. */
  waiting: number
}

/** Rows that arrive one after the other, but only the first time. */
const ARRIVING = 12
const ARRIVED_MS = 1_400

/** A table, and the same rows as cards on a phone. A press on a row chooses it. */
export function List<T extends { id: string | number }>({
  rows,
  waitingRows = 9,
  columns,
  card,
  actions,
  actionsWidth = "46px",
  chosen,
  onChoose,
  rowClassName,
  tall,
  sorting,
  onSort,
  updating,
}: {
  /** Grey rows are shown until there are some. */
  rows?: T[]
  waitingRows?: number
  columns: Column<T>[]
  card: (row: T) => React.ReactNode
  /** At the end of each row. Pressing them doesn't choose the row. */
  actions?: (row: T, place: "table" | "card") => React.ReactNode
  actionsWidth?: string
  chosen?: T["id"] | null
  onChoose: (row: T) => void
  rowClassName?: (row: T) => string | undefined
  tall?: boolean
  sorting?: Sorting
  onSort?: (by: string) => void
  /** The rows are about to be replaced. */
  updating?: boolean
}) {
  const arriving = useArriving(rows !== undefined)
  const turn = (index: number) =>
    index < ARRIVING ? ({ "--i": index } as React.CSSProperties) : undefined

  return (
    <div
      aria-busy={!rows || updating}
      className="no-scrollbar min-h-0 overflow-y-auto rounded-2xl border bg-card shadow-card"
    >
      <table className="w-full table-fixed border-separate border-spacing-0 phone:hidden">
        <colgroup>
          {columns.map(({ key, width, className }) => (
            <col key={key} className={className} style={{ width }} />
          ))}
          {actions && <col style={{ width: actionsWidth }} />}
        </colgroup>
        <thead>
          <tr className="text-left text-[12.5px] text-muted-foreground">
            {columns.map((column) => (
              <HeadCell
                key={column.key}
                column={column}
                sorting={sorting}
                onSort={onSort}
              />
            ))}
            {actions && (
              <th className={headCell}>
                <span className="sr-only">{appCopy.actions}</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody className={arriving ? "arriving" : undefined}>
          {rows
            ? rows.map((row, index) => (
                <tr
                  key={row.id}
                  data-row={row.id}
                  style={turn(index)}
                  onClick={() => onChoose(row)}
                  className={cn(
                    "group/row cursor-pointer *:border-t *:px-2.5 first:*:border-t-0 *:first:pl-3.5",
                    tall ? "*:h-13.5 *:py-1.75" : "*:h-12.75",
                    row.id === chosen
                      ? "bg-blue-soft shadow-[inset_2px_0_var(--blue-2)] *:border-blue-line [&+tr>*]:border-blue-line"
                      : "hover:bg-accent",
                    rowClassName?.(row)
                  )}
                >
                  {columns.map(({ key, className, cell }) => (
                    <td key={key} className={className}>
                      {cell(row)}
                    </td>
                  ))}
                  {actions && (
                    <td className="px-2!" onClick={(event) => event.stopPropagation()}>
                      {actions(row, "table")}
                    </td>
                  )}
                </tr>
              ))
            : Array.from({ length: waitingRows }, (_, index) => (
                <WaitingRow
                  key={index}
                  index={index}
                  columns={columns}
                  hasActions={Boolean(actions)}
                />
              ))}
        </tbody>
      </table>
      <ul className={cn("hidden phone:block", arriving && "arriving")}>
        {rows
          ? rows.map((row, index) => (
              <li
                key={row.id}
                data-row={row.id}
                style={turn(index)}
                onClick={() => onChoose(row)}
                className={cn(
                  "group/row flex items-start gap-3 border-t py-3 pr-0.5 pl-3.25 first:border-t-0",
                  !actions && "pr-3.25",
                  row.id === chosen && "bg-blue-soft",
                  rowClassName?.(row)
                )}
              >
                {card(row)}
                {actions && (
                  <div onClick={(event) => event.stopPropagation()}>
                    {actions(row, "card")}
                  </div>
                )}
              </li>
            ))
          : Array.from({ length: 7 }, (_, index) => (
              <WaitingItem key={index} index={index} className="border-t px-3.25 py-3" />
            ))}
      </ul>
    </div>
  )
}

const headCell =
  "sticky top-0 z-1 h-9 border-b bg-popover px-2.5 font-medium first:pl-3.5"

function HeadCell<T>({
  column: { key, title, sorts, className },
  sorting,
  onSort,
}: {
  column: Column<T>
  sorting?: Sorting
  onSort?: (by: string) => void
}) {
  const sorted = sorting?.by === key
  const Arrow = sorted && !sorting.down ? ArrowUp02Icon : ArrowDown02Icon
  return (
    <th
      scope="col"
      aria-sort={
        sorted ? (sorting.down ? "descending" : "ascending") : undefined
      }
      className={cn(headCell, className)}
    >
      {sorts ? (
        <button
          type="button"
          onClick={() => onSort?.(key)}
          className={cn(
            "group/sort inline-flex h-6.5 cursor-pointer items-center gap-1 rounded-md outline-offset-2 outline-ring hover:text-ink focus-visible:outline-2",
            sorted && "text-ink"
          )}
        >
          {title}
          <Arrow
            className={cn(
              "size-3.5",
              !sorted && "opacity-0 group-hover/sort:opacity-60"
            )}
          />
        </button>
      ) : (
        title
      )}
    </th>
  )
}

/** The name in a row: a button, so that the keyboard can choose the row too. */
export function RowName({
  chosen,
  sentence,
  className,
  children,
  ...props
}: React.ComponentProps<"button"> & {
  chosen: boolean
  /** A whole sentence, which may take several lines. Its names are bold. */
  sentence?: boolean
}) {
  return (
    // The press goes on to the row, which does the choosing.
    <button
      type="button"
      aria-pressed={chosen}
      className={cn(
        "max-w-full cursor-pointer rounded text-left outline-offset-2 outline-ring focus-visible:outline-2",
        sentence
          ? "leading-4.75 phone:text-[14.5px]/5"
          : "truncate font-[550] text-ink phone:text-[15px]/5.25",
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}

const greyLine =
  "block h-2.25 animate-breathe rounded-[5px] bg-track motion-reduce:animate-none"
const greyTile = cn(greyLine, "size-8 shrink-0 rounded-[10px]")

/** Different lengths, so that it looks like text. */
const uneven = (width: number, index: number, column = 0) => ({
  width: `${width - ((index * 17 + column * 9) % 25)}%`,
})

function WaitingRow<T>({
  index,
  columns,
  hasActions,
}: {
  index: number
  columns: Column<T>[]
  hasActions: boolean
}) {
  return (
    <tr
      aria-hidden
      className="animate-waiting *:h-12.75 *:border-t *:px-2.5 first:*:border-t-0 *:first:pl-3.5"
    >
      {columns.map(({ key, className, waiting }, column) => (
        <td key={key} className={className}>
          <div className="flex items-center gap-2.5">
            {column === 0 && <i className={greyTile} />}
            <i className={greyLine} style={uneven(waiting, index, column)} />
          </div>
        </td>
      ))}
      {hasActions && <td />}
    </tr>
  )
}

/** The same for a card or a line in a box. */
export function WaitingItem({
  index,
  className,
}: {
  index: number
  className?: string
}) {
  return (
    <li
      aria-hidden
      className={cn(
        "flex animate-waiting items-center gap-3 first:border-t-0",
        className
      )}
    >
      <i className={greyTile} />
      <div className="grid flex-1 gap-2.5">
        <i className={greyLine} style={uneven(64, index)} />
        <i className={greyLine} style={uneven(82, index, 1)} />
      </div>
    </li>
  )
}

export function Pager({
  page,
  size,
  total,
  onPage,
  className,
}: {
  /** Starts at 0, like the API's. */
  page: number
  size: number
  total: number
  onPage: (page: number) => void
  className?: string
}) {
  const first = page * size
  const last = Math.min(first + size, total)
  return (
    <div
      className={cn(
        "flex h-13.5 shrink-0 items-center justify-between gap-3 text-[12.5px] text-muted-foreground phone:h-17",
        className
      )}
    >
      <span className="tabular-nums">
        {appCopy.range(first + 1, last, total)}
      </span>
      <div className="flex gap-1.5">
        <Button size="small" disabled={page === 0} onClick={() => onPage(page - 1)}>
          {appCopy.buttons.previous}
        </Button>
        <Button size="small" disabled={last >= total} onClick={() => onPage(page + 1)}>
          {appCopy.buttons.next}
        </Button>
      </div>
    </div>
  )
}

/** True for a moment after the first rows came in. */
function useArriving(ready: boolean) {
  const [arrived, setArrived] = useState(false)
  useEffect(() => {
    if (!ready) return
    const timer = setTimeout(() => setArrived(true), ARRIVED_MS)
    return () => clearTimeout(timer)
  }, [ready])
  return ready && !arrived
}
