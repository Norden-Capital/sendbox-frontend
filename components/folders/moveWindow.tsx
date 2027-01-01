"use client"

import { Dialog } from "@base-ui/react/dialog"
import { useEffect, useRef, useState } from "react"

import { dialogButton } from "@/components/app/dialog"
import { useApi } from "@/components/app/useApi"
import { WindowBox } from "@/components/app/window"
import { ArrowLeft2Icon, FolderIcon, HomeIcon } from "@/components/icons/iconsax"
import { type FolderInTree, foldersPath, type PlaceId, type Step } from "@/lib/folders"
import { cn } from "@/lib/utils"

import { around, type Branch, branchesOf } from "./folderTree"
import { foldersCopy } from "./foldersCopy"
import { type Item, nameOfAll, placeProblem, topFor } from "./items"
import { smallWindow, smallWindowTitle } from "./nameWindow"

const copy = foldersCopy.moving

/** "Move to…": all folders as a tree, for the keyboard and for long ways. */
export function MoveWindow({
  items,
  open,
  onMove,
  onClose,
}: {
  items: Item[]
  open: boolean
  /** With the way to the chosen folder, from the top down */
  onMove: (to: Step[]) => void
  onClose: () => void
}) {
  return (
    <Dialog.Root open={open} onOpenChange={(open) => !open && onClose()}>
      <WindowBox
        title={copy.title(nameOfAll(items))}
        className={smallWindow}
        titleClassName={smallWindowTitle}
      >
        <Body items={items} onMove={onMove} />
      </WindowBox>
    </Dialog.Root>
  )
}

function Body({ items, onMove }: { items: Item[]; onMove: (to: Step[]) => void }) {
  const { data, error } = useApi<FolderInTree[]>(foldersPath)
  return (
    <>
      {data ? (
        <Tree folders={data} items={items} onMove={onMove} />
      ) : (
        <p role="status" className="mt-4 h-75">
          {error && placeProblem(error)}
        </p>
      )}
    </>
  )
}

function Tree({
  folders,
  items,
  onMove,
}: {
  folders: FolderInTree[]
  items: Item[]
  onMove: (to: Step[]) => void
}) {
  /** Where all of them are. Nothing if they come from several places. */
  const home = items.every(({ parentId }) => parentId === items[0].parentId)
    ? items[0].parentId
    : undefined
  const [opened, setOpened] = useState(() => around(folders, home ?? null))
  const [at, setAt] = useState<PlaceId>(home ?? null)
  const list = useRef<HTMLUListElement>(null)
  // The folders come a moment after the window, which has given the keyboard to its x.
  useEffect(() => {
    list.current?.querySelector<HTMLElement>("[aria-selected=true]")?.focus()
  }, [])
  const moved = new Set(
    items.filter(({ kind }) => kind === "folder").map(({ id }) => id)
  )
  const lines = branchesOf(folders, (id) => opened.has(id) && !moved.has(id))
  const now = lines.find(({ id }) => id === at) ?? lines[0]
  const top = topFor(items)
  /** What is in no folder is beside the folders, and not around them. */
  const isLoose = top === foldersCopy.uncategorized
  const whyNot = ({ id }: Branch) =>
    id === home ? copy.here : id && moved.has(id) ? copy.itself : undefined
  const canMove = !whyNot(now)

  function goTo(line: Branch | undefined) {
    if (!line) return
    setAt(line.id)
    const row = list.current?.querySelector<HTMLElement>(
      `[data-line="${line.id ?? "top"}"]`
    )
    row?.focus()
  }
  function turn({ id }: Branch) {
    if (!id) return
    setOpened((old) => {
      const next = new Set(old)
      if (!next.delete(id)) next.add(id)
      return next
    })
  }
  function onKeyDown(event: React.KeyboardEvent) {
    const here = lines.indexOf(now)
    const closes = now.isOpen && now.id
    const to = {
      ArrowDown: () => goTo(lines[here + 1]),
      ArrowUp: () => goTo(lines[here - 1]),
      Home: () => goTo(lines[0]),
      End: () => goTo(lines.at(-1)),
      ArrowRight: () => {
        if (now.isOpen) goTo(now.hasMore ? lines[here + 1] : undefined)
        else if (now.hasMore) turn(now)
      },
      ArrowLeft: () => {
        if (closes) turn(now)
        else if (now.id) goTo(lines.find(({ id }) => id === now.parentId))
      },
      Enter: () => canMove && onMove(now.path),
    }[event.key]
    if (!to || event.ctrlKey || event.metaKey || event.altKey) return
    event.preventDefault()
    to()
  }

  return (
    <>
      <ul
        ref={list}
        role="tree"
        aria-label={copy.tree}
        onKeyDown={onKeyDown}
        className="mt-4 -mr-3 -ml-2 h-75 overflow-y-auto pr-3 pb-1"
      >
        {lines.map((line) => (
          <Line
            key={line.id ?? "top"}
            line={line}
            top={top}
            level={isLoose && line.id ? line.level - 1 : line.level}
            chosen={line === now}
            whyNot={whyNot(line)}
            closed={!!line.id && moved.has(line.id)}
            onChoose={() => setAt(line.id)}
            onTurn={() => turn(line)}
          />
        ))}
      </ul>
      <div className="mt-4 flex gap-3">
        <button
          type="button"
          aria-disabled={!canMove || undefined}
          onClick={() => canMove && onMove(now.path)}
          className={cn(dialogButton("strong"), "aria-disabled:cursor-default")}
        >
          {copy.yes}
        </button>
        <Dialog.Close className={dialogButton("quiet")}>
          {foldersCopy.name.cancel}
        </Dialog.Close>
      </div>
    </>
  )
}

function Line({
  line: { id, path, hasMore, isOpen },
  top,
  level,
  chosen,
  whyNot,
  closed,
  onChoose,
  onTurn,
}: {
  line: Branch
  /** What the top is called */
  top: string
  level: number
  chosen: boolean
  /** Why nothing can go there */
  whyNot?: string
  /** What is in it can't be seen: it is being moved itself. */
  closed: boolean
  onChoose: () => void
  onTurn: () => void
}) {
  const name = path.at(-1)?.name ?? top
  const turns = hasMore && !closed && id !== null
  const isRoot = id === null && top === foldersCopy.top
  const Sign = isRoot ? HomeIcon : FolderIcon
  return (
    <li
      role="treeitem"
      aria-level={level}
      aria-selected={chosen}
      aria-expanded={turns ? isOpen : undefined}
      aria-disabled={!!whyNot || undefined}
      data-line={id ?? "top"}
      tabIndex={chosen ? 0 : -1}
      onClick={onChoose}
      className="flex h-9 cursor-pointer scroll-my-2 items-center gap-2 rounded-[10px] pr-2.5 text-[13.5px]/5 text-ink outline-offset-[-2px] outline-ring select-none hover:bg-hover focus-visible:outline-2 aria-selected:chosen aria-disabled:text-muted-foreground"
      style={{ paddingLeft: 6 + (level - 1) * 18 }}
    >
      {/* Without a name: the line itself opens, with the arrow keys. */}
      <span
        aria-hidden
        onClick={(event) => {
          if (!turns) return
          event.stopPropagation()
          onTurn()
        }}
        className={cn(
          "-my-1 grid size-6 shrink-0 place-items-center rounded-md",
          turns ? "hover:bg-hover" : "invisible",
          isRoot && "hidden"
        )}
      >
        <ArrowLeft2Icon className={cn("size-3.5 rotate-180", isOpen && "-rotate-90")} />
      </span>
      <Sign className={cn("size-4.75 shrink-0", isRoot && "ml-1.5")} />
      <span title={name} className="min-w-0 flex-1 truncate">
        {name}
      </span>
      {whyNot && <span className="shrink-0 text-[12px]/5">{whyNot}</span>}
    </li>
  )
}
