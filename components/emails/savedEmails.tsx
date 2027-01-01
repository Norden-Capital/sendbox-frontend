"use client"

import Link from "next/link"
import { Fragment, memo, useEffect, useMemo, useRef, useState } from "react"

import { api } from "@/components/app/api"
import { dialogButton } from "@/components/app/dialog"
import { sayProblem } from "@/components/app/messages"
import { problemText } from "@/components/app/problems"
import { QueryLink } from "@/components/app/queryLink"
import { Question } from "@/components/app/question"
import { pageForAddress } from "@/components/app/useQuery"
import { useTabName } from "@/components/editor/useTabName"
import { ChosenBar } from "@/components/folders/chosenBar"
import { Crumbs } from "@/components/folders/crumbs"
import { DragHand } from "@/components/folders/dragHand"
import type { FolderWish } from "@/components/folders/folderCard"
import { FolderList } from "@/components/folders/folderList"
import { foldersCopy } from "@/components/folders/foldersCopy"
import { ItemBox } from "@/components/folders/itemBox"
import {
  emailItem,
  folderItem,
  idsOf,
  type Item,
  itemsOf,
  looseWay,
  nameOfAll,
  placeProblem,
} from "@/components/folders/items"
import { Lies } from "@/components/folders/lies"
import { MoveWindow } from "@/components/folders/moveWindow"
import { NameWindow } from "@/components/folders/nameWindow"
import { openFolder, placeQuery, uncategorized } from "@/components/folders/placeQuery"
import { TagsWindow } from "@/components/folders/tagsWindow"
import { useChosen } from "@/components/folders/useChosen"
import { useItemActions } from "@/components/folders/useItemActions"
import { useItemDrag } from "@/components/folders/useItemDrag"
import { Edit2Icon, TrashIcon } from "@/components/icons/iconsax"
import { type Design, designCopyPath } from "@/lib/designs"
import {
  type Folder,
  folderPath,
  foldersPath,
  type Inside,
  itemsPath,
  type Place,
  type PlaceId,
  type Step,
} from "@/lib/folders"
import { useLatest } from "@/lib/useLatest"
import { cn } from "@/lib/utils"

import { cardLink, EmailCard } from "./emailCard"
import { savedColor } from "./emailColors"
import { EmailOptions } from "./emailOptions"
import { EmailPreview } from "./emailPreview"
import { emailsCopy } from "./emailsCopy"
import { emailAlone, newEmail, savedEmail } from "./emailsPages"
import { cardGrid, useCardsInRow } from "./useCardWidth"
import { isEmpty, usePlace, useScrollOfPlace } from "./usePlace"

const copy = emailsCopy.saved

/** What is open over the page. Closed, it still says the same while it goes. */
type Asked = { open: boolean } & (
  | { what: "name"; folder?: Folder }
  | { what: "move"; items: Item[] }
  | { what: "tags"; folder: Folder }
  | { what: "delete"; items: Item[]; inside: Inside }
)

/**
 * The saved emails: those in no folder, and then the folders. Or what is in one folder,
 * or what a search has found in all of them. With nothing saved yet, `children`.
 */
export function SavedEmails({ children }: { children: React.ReactNode }) {
  const [hasCards, setHasCards] = useState(false)
  const [list, inRow] = useCardsInRow(hasCards)
  const now = usePlace(inRow)
  const { place, whole, isTop, isSplit, error, search, page, pages, saving } = now
  const { setQuery, reload, change } = now
  const hasAnyCard = !!place?.emails.items.length
  if (hasCards !== hasAnyCard) setHasCards(hasAnyCard)
  const heading = useRef<HTMLHeadingElement>(null)
  const root = useScrollOfPlace(place, search, page, heading)
  const isLoose = place?.path === looseWay
  useTabName(
    place?.folder?.name ?? (isLoose ? foldersCopy.uncategorized : copy.tabTitle)
  )

  const here = place?.folder?.id ?? null
  const items = useMemo(
    () => (place ? itemsOf(place, isSplit) : []),
    [place, isSplit]
  )
  const { chosen, isChosen, letGo, onClickCapture } = useChosen(
    items,
    `${search || here || isLoose}#${page}`
  )
  const { move, remove, paint } = useItemActions({
    place: whole,
    isSearch: !!search,
    change,
    reload,
  })
  const [asked, setAsked] = useState<Asked>()
  const [busy, setBusy] = useState(false)
  const [previewed, setPreviewed] = useState<Design>()
  // The page stays in memory after leaving it, as with "Edit" in the preview.
  useEffect(() => () => setPreviewed(undefined), [])
  const close = () => setAsked((old) => old && { ...old, open: false })

  /** From the top to a folder on this page, or on the way to it */
  function wayTo(id: PlaceId): Step[] {
    if (!place || !id) return []
    const folder = place.folders.find((folder) => folder.id === id)
    if (!folder) {
      return place.path.slice(0, place.path.findIndex((step) => step.id === id) + 1)
    }
    return [...wayOf(place, search, folder.parentId), folder]
  }

  async function moveAll(items: Item[], to: Step[]) {
    letGo()
    const isLast = !search && items.length === place?.emails.items.length
    await move(items, to)
    if (isLast && page > 0) setQuery({ page: pageForAddress(page - 1) }, true)
  }

  const { drag, hand, onPointerDown } = useItemDrag({
    getItems: (id) => (isChosen(id) ? chosen : items.filter((item) => item.id === id)),
    canDrop: (items, to) =>
      items.some(({ parentId }) => parentId !== to) &&
      !wayTo(to).some(({ id }) => items.some((item) => item.id === id)),
    onDrop: (items, to) => void moveAll(items, wayTo(to)),
  })
  const held = new Set(drag?.items.map(({ id }) => id))

  async function askToDelete(items: Item[]) {
    let inside: Inside = { emails: 0, folders: 0 }
    if (items.some(({ kind }) => kind === "folder")) {
      const counted = await api.post<Inside>(itemsPath("count"), idsOf(items))
      if (!counted.ok) {
        sayProblem(placeProblem(counted.error))
        return reload()
      }
      inside = counted.data
    }
    setAsked({ what: "delete", items, inside, open: true })
  }

  async function removeAll(items: Item[]) {
    if (busy) return
    setBusy(true)
    const isLast = !search && items.length === place?.emails.items.length
    const isRemoved = await remove(items)
    setBusy(false)
    close()
    if (!isRemoved) return
    letGo()
    // Its three dots are gone, so the keyboard goes on from the top.
    heading.current?.focus({ preventScroll: true })
    if (isLast && page > 0) setQuery({ page: pageForAddress(page - 1) }, true)
  }

  async function makeCopy({ id }: Design) {
    if (busy) return
    setBusy(true)
    const copied = await api.post<Design>(designCopyPath(id))
    setBusy(false)
    if (!copied.ok) {
      const { error } = copied
      sayProblem(error.code === "NOT_FOUND" ? copy.gone : problemText(error))
    }
    // The last changed is the first on the first page.
    if (copied.ok && page > 0) setQuery({ page: null })
    else reload()
  }

  const onPaint = useLatest(paint)
  const onFolderWish = useLatest((wish: FolderWish, folder: Folder) => {
    if (wish === "rename") setAsked({ what: "name", folder, open: true })
    if (wish === "tags") setAsked({ what: "tags", folder, open: true })
    if (wish === "move") {
      setAsked({ what: "move", items: [folderItem(folder)], open: true })
    }
    if (wish === "delete") void askToDelete([folderItem(folder)])
  })
  const onEmailWish = useLatest((wish: EmailWish, email: Design) => {
    if (wish === "preview") setPreviewed(email)
    if (wish === "copy") void makeCopy(email)
    if (wish === "move") {
      setAsked({ what: "move", items: [emailItem(email)], open: true })
    }
    if (wish === "delete") void askToDelete([emailItem(email)])
  })

  if (error) {
    return (
      <Note title={copy.problem} text={problemText(error)}>
        <button type="button" onClick={reload} className={dialogButton("strong")}>
          {copy.again}
        </button>
      </Note>
    )
  }
  if (!place || !whole) return null
  const empty = isEmpty(place)
  if (isEmpty(whole) && (isTop || isLoose)) return saving ? null : children

  const { folders, emails } = place
  const go = (to: number) => setQuery({ [placeQuery.page]: pageForAddress(to) })
  // With keys, both lists stay the same when they change places.
  const folderList = (
    <Fragment key="folders">
      {isSplit && <Heading name={foldersCopy.folders} count={folders.length} />}
      {folders.length > 0 && (
        <FolderList
          folders={folders}
          pathOf={
            search ? (folder) => wayOf(place, search, folder.parentId) : undefined
          }
          isChosen={isChosen}
          held={drag && held}
          over={drag?.over}
          onWish={onFolderWish}
          onPaint={onPaint}
        />
      )}
      {place.moreFolders && <p className="mb-4">{foldersCopy.search.more}</p>}
    </Fragment>
  )
  const emailList = (
    <Fragment key="emails">
      {isSplit && (
        <Heading name={foldersCopy.uncategorized} count={emails.total}>
          {emails.total > inRow && (
            <QueryLink
              change={openFolder(uncategorized)}
              className="ml-auto rounded-lg text-sm/4.5 text-muted-foreground outline-offset-4 outline-ring hover:text-ink focus-visible:outline-2"
            >
              {foldersCopy.seeAll}
              <span className="sr-only">: {foldersCopy.uncategorized}</span>
            </QueryLink>
          )}
        </Heading>
      )}
      <ul ref={list} aria-label={foldersCopy.emails} className={`mt-3 ${cardGrid}`}>
        {emails.items.map((email) => (
          <SavedCard
            key={email.id}
            email={email}
            path={
              search
                ? email.folderId
                  ? wayOf(place, search, email.folderId)
                  : looseWay
                : undefined
            }
            chosen={isChosen(email.id)}
            held={held.has(email.id)}
            onWish={onEmailWish}
          />
        ))}
      </ul>
      {!isSplit && (pages > 1 || page > 0) && (
        <nav
          aria-label={copy.pages}
          className="mt-8 flex items-center justify-center gap-3"
        >
          <PageStep off={page <= 0} onClick={() => go(Math.min(page, pages) - 1)}>
            {copy.before}
          </PageStep>
          <span>{copy.pageOf(page + 1, pages)}</span>
          <PageStep off={page >= pages - 1} onClick={() => go(page + 1)}>
            {copy.next}
          </PageStep>
        </nav>
      )}
    </Fragment>
  )
  return (
    <div
      ref={root}
      onClickCapture={onClickCapture}
      onPointerDown={onPointerDown}
      onMouseDown={(event) => {
        // With Shift, the browser would mark all words up to here.
        if (event.shiftKey) event.preventDefault()
      }}
      onDragStart={(event) => event.preventDefault()}
      onKeyDown={(event) => {
        if (event.key === "Escape" && chosen.length) letGo()
      }}
      className={cn(
        "relative flex min-h-full flex-col pt-3.5 pr-[calc(var(--edge)-8px)] pb-7.5 pl-1",
        drag && "cursor-grabbing select-none [&_*]:cursor-grabbing!"
      )}
    >
      <div className="flex min-h-9.5 items-center gap-2.5">
        {search ? (
          <h1
            ref={heading}
            tabIndex={-1}
            className="min-w-0 truncate py-1 text-[17px]/6 text-ink outline-none"
          >
            {foldersCopy.search.title(search)}
          </h1>
        ) : (
          <Crumbs path={place.path} over={drag?.over} heading={heading} />
        )}
        {!isSplit && emails.total > 0 && (
          <p className="shrink-0 rounded-full bg-hover px-2.5 py-0.5 text-[13px]/5 text-ink">
            <span aria-hidden>{emails.total}</span>
            <span className="sr-only">
              {foldersCopy.all({ emails: emails.total, folders: 0 })}
            </span>
          </p>
        )}
        <div className="ml-auto flex shrink-0 gap-2.5">
          {search ? (
            <button
              type="button"
              onClick={() => setQuery({ [placeQuery.search]: null, page: null }, true)}
              className={dialogButton("quiet")}
            >
              {foldersCopy.search.clear}
            </button>
          ) : (
            <>
              {!isLoose && (
                <button
                  type="button"
                  onClick={() => setAsked({ what: "name", open: true })}
                  className={dialogButton("quiet")}
                >
                  {foldersCopy.newFolder}
                </button>
              )}
              <Link href={newEmail({ folder: here })} className={dialogButton("strong")}>
                {copy.newEmail.name}
              </Link>
            </>
          )}
        </div>
      </div>
      <p role="status" className="sr-only">
        {search &&
          foldersCopy.search.count({ emails: emails.total, folders: folders.length })}
      </p>
      {isSplit ? [emailList, folderList] : [folderList, emailList]}
      {empty && !search && (
        <Note {...(isLoose ? foldersCopy.noneLoose : foldersCopy.empty)}>
          <Link href={newEmail({ folder: here })} className={dialogButton("quiet")}>
            {copy.newEmail.name}
          </Link>
        </Note>
      )}
      {empty && search && (
        <Note
          title={foldersCopy.search.nothing}
          text={foldersCopy.search.nothingText}
        />
      )}
      {chosen.length > 0 && (
        <ChosenBar
          count={chosen.length}
          onMove={() => setAsked({ what: "move", items: chosen, open: true })}
          onDelete={() => void askToDelete(chosen)}
          onDone={() => {
            letGo()
            heading.current?.focus({ preventScroll: true })
          }}
        />
      )}
      {drag && <DragHand drag={drag} ref={hand} />}
      {previewed && (
        <EmailPreview
          id={previewed.id}
          name={previewed.name}
          kind={copy.kind}
          email={previewed.content}
          alone={emailAlone({ saved: previewed.id })}
          use={{
            name: copy.edit,
            href: savedEmail(previewed.id),
            Icon: Edit2Icon,
          }}
          onClose={() => setPreviewed(undefined)}
        />
      )}
      {asked?.what === "name" && (
        <NameWindow
          folder={asked.folder}
          open={asked.open}
          onName={(name) =>
            asked.folder
              ? api.put<Folder>(folderPath(asked.folder.id), { name })
              : api.post<Folder>(foldersPath, { name, parentId: here })
          }
          onDone={() => {
            close()
            reload()
          }}
          onClose={close}
        />
      )}
      {asked?.what === "move" && (
        <MoveWindow
          items={asked.items}
          open={asked.open}
          onMove={(to) => {
            close()
            void moveAll(asked.items, to)
          }}
          onClose={close}
        />
      )}
      {asked?.what === "tags" && (
        <TagsWindow
          folder={asked.folder}
          open={asked.open}
          onChange={reload}
          onClose={close}
        />
      )}
      {asked?.what === "delete" && (
        <Question
          words={foldersCopy.deleting}
          Icon={TrashIcon}
          open={asked.open}
          text={foldersCopy.deleting.text(
            nameOfAll(asked.items),
            asked.items.length,
            asked.inside
          )}
          busy={busy}
          onYes={() => void removeAll(asked.items)}
          onCancel={close}
        />
      )}
    </div>
  )
}

const top: Step[] = []

/** The way to where something lies. Always the same one for the same answer. */
function wayOf({ path, paths }: Place, search: string, id: PlaceId): Step[] {
  if (!search) return path
  return (id && paths[id]) || top
}

type EmailWish = "preview" | "copy" | "move" | "delete"

/** Drawn again only when something about this one has changed: an email is heavy. */
const SavedCard = memo(function SavedCard({
  email,
  path,
  chosen,
  held,
  onWish,
}: {
  email: Design
  /** For a hit of a search: where it lies */
  path?: Step[]
  chosen: boolean
  held: boolean
  onWish: (wish: EmailWish, email: Design) => void
}) {
  const { id, name, content } = email
  return (
    <EmailCard
      id={id}
      name={name}
      email={content}
      color={savedColor}
      chosen={chosen}
      held={held}
      box={<ItemBox name={name} chosen={chosen} className="top-1.5 left-1.5 size-10" />}
      note={path && <Lies path={path} />}
      title={
        <Link href={savedEmail(id)} draggable={false} className={cardLink}>
          {name}
        </Link>
      }
      action={
        <EmailOptions
          name={name}
          onPreview={() => onWish("preview", email)}
          onCopy={() => onWish("copy", email)}
          onMove={() => onWish("move", email)}
          onDelete={() => onWish("delete", email)}
        />
      }
    />
  )
})

/** At the top: above the emails in no folder, and above the folders */
function Heading({
  name,
  count,
  children,
}: {
  name: string
  count: number
  children?: React.ReactNode
}) {
  return (
    <div className="mt-4 flex items-center gap-2.5 text-ink">
      <h2 className="text-[15.5px]/6">{name}</h2>
      <p className="rounded-full bg-hover px-2.25 text-[12.5px]/5">{count}</p>
      {children}
    </div>
  )
}

/** Instead of a list */
function Note({
  title,
  text,
  children,
}: {
  title: string
  text: string
  children?: React.ReactNode
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center pb-20 text-center">
      <p className="text-[17px]/6 text-ink">{title}</p>
      <p className="mt-1 mb-4">{text}</p>
      {children}
    </div>
  )
}

function PageStep({
  off,
  onClick,
  ...props
}: { off: boolean } & React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      {...props}
      aria-disabled={off || undefined}
      onClick={off ? undefined : onClick}
      className="tile h-(--tile-size) cursor-pointer px-3.5 text-ink outline-ring hover:tile-lit focus-visible:outline-2 aria-disabled:cursor-default aria-disabled:opacity-50"
    />
  )
}
