"use client"

import { Dialog } from "@base-ui/react/dialog"
import { useId, useRef, useState } from "react"

import { api } from "@/components/app/api"
import { dialogButton } from "@/components/app/dialog"
import { useApi } from "@/components/app/useApi"
import { WindowBox } from "@/components/app/window"
import { Edit2Icon, TickIcon } from "@/components/icons/iconsax"
import {
  type CountedTag,
  type Folder,
  folderTagsPath,
  longestTag,
  mostTags,
  type Tag,
  type TagColor,
  tagColors,
  tagPath,
  tagsPath,
} from "@/lib/folders"
import { cn } from "@/lib/utils"

import { foldersCopy } from "./foldersCopy"
import { byName } from "./folderTree"
import { nameProblem, placeProblem } from "./items"
import { nameField, smallWindow, smallWindowTitle } from "./nameWindow"
import { TagMark, tagTones } from "./tagMark"

const copy = foldersCopy.tagging
const small = "h-8.5 rounded-xl px-3 text-[13.5px]/5"

/** The team's tags: which of them a folder has, and what they are called. */
export function TagsWindow({
  folder,
  open,
  onChange,
  onClose,
}: {
  folder: Folder
  open: boolean
  /** The page may show other tags than before, on this folder or on others. */
  onChange: () => void
  onClose: () => void
}) {
  return (
    <Dialog.Root open={open} onOpenChange={(open) => !open && onClose()}>
      <WindowBox
        title={copy.title(folder.name)}
        className={smallWindow}
        titleClassName={smallWindowTitle}
      >
        <Body folder={folder} onChange={onChange} />
      </WindowBox>
    </Dialog.Root>
  )
}

function Body({ folder, onChange }: { folder: Folder; onChange: () => void }) {
  const { data, error, reload, change } = useApi<CountedTag[]>(tagsPath)
  const [own, setOwn] = useState(() => folder.tags.map(({ id }) => id))
  const [edited, setEdited] = useState<CountedTag>()
  const [problem, setProblem] = useState<string>()
  /** One after the other, so that the last click is also the last to arrive. */
  const line = useRef(Promise.resolve())
  const isFull = own.length >= mostTags

  function setTags(next: string[]) {
    setOwn(next)
    setProblem(undefined)
    line.current = line.current.then(async () => {
      const saved = await api.put<Folder>(folderTagsPath(folder.id), { tagIds: next })
      if (saved.ok) {
        reload()
        return onChange()
      }
      setProblem(placeProblem(saved.error))
      const now = await api.get<CountedTag[]>(tagsPath)
      // Somebody has removed a tag meanwhile: the others can still be chosen.
      const there = now.ok && new Set(now.data.map(({ id }) => id))
      setOwn(folder.tags.map(({ id }) => id).filter((id) => !there || there.has(id)))
      reload()
      onChange()
    })
  }

  function toggle({ id }: Tag) {
    if (own.includes(id)) setTags(own.filter((each) => each !== id))
    else if (!isFull) setTags([...own, id])
  }

  if (!data) {
    return (
      <p role="status" className="mt-4 h-60">
        {error && placeProblem(error)}
      </p>
    )
  }
  const tags = [...data].sort(byName)
  const unused = tagColors.find((color) => data.every((tag) => tag.color !== color))
  return (
    <>
      {tags.length ? (
        <ul
          aria-label={copy.list}
          className="mt-4 -mr-3 -ml-2 max-h-60 overflow-y-auto pr-3"
        >
          {tags.map((tag) => {
            const on = own.includes(tag.id)
            return (
              <li key={tag.id} className="flex items-center gap-1">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={on}
                  aria-disabled={(!on && isFull) || undefined}
                  onClick={() => toggle(tag)}
                  className="group flex h-9 min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-[10px] px-2 outline-offset-[-2px] outline-ring not-aria-disabled:hover:bg-hover focus-visible:outline-2 aria-disabled:cursor-default aria-disabled:opacity-50"
                >
                  <span
                    className={cn(
                      "grid size-4.5 shrink-0 place-items-center rounded-md",
                      on
                        ? "bg-pick text-white"
                        : "inset-ring-[1.5px] inset-ring-(--well-line)"
                    )}
                  >
                    {on && <TickIcon className="size-3" />}
                  </span>
                  <TagMark tag={tag} className="h-5.5 text-[13px]/5.5" />
                </button>
                <button
                  type="button"
                  aria-label={copy.edit(tag.name)}
                  aria-pressed={edited?.id === tag.id}
                  onClick={() => setEdited(tag)}
                  className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-icon outline-offset-[-2px] outline-ring hover:bg-hover focus-visible:outline-2 aria-pressed:bg-hover"
                >
                  <Edit2Icon className="size-4.25" />
                </button>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="mt-4">{copy.none}</p>
      )}
      {(problem || isFull) && (
        <p
          role={problem ? "alert" : "status"}
          className={cn("mt-2 text-[12.5px]/4.25", problem && "text-(--wrong)")}
        >
          {problem ?? copy.full(mostTags)}
        </p>
      )}
      <div className="mt-4 border-t border-line pt-4">
        <TagForm
          key={edited?.id ?? `new-${data.length}`}
          tag={edited}
          color={edited?.color ?? unused ?? "blue"}
          onDone={() => setEdited(undefined)}
          onSaved={(saved) => {
            if (!edited) {
              change((old) => [...old, { ...saved, folders: 0 }])
              if (!isFull) return setTags([...own, saved.id])
            }
            reload()
            onChange()
          }}
          onRemoved={({ id }) => {
            change((old) => old.filter((tag) => tag.id !== id))
            setOwn((old) => old.filter((each) => each !== id))
            reload()
            onChange()
          }}
        />
      </div>
    </>
  )
}

/** A word and a color: for a new tag, or to change or remove one. */
function TagForm({
  tag,
  color: first,
  onDone,
  onSaved,
  onRemoved,
}: {
  tag?: CountedTag
  color: TagColor
  onDone: () => void
  onSaved: (tag: Tag) => void
  onRemoved: (tag: Tag) => void
}) {
  const id = useId()
  const field = useRef<HTMLInputElement>(null)
  const [name, setName] = useState(tag?.name ?? "")
  const [color, setColor] = useState(first)
  const [asks, setAsks] = useState(false)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string>()

  async function save() {
    if (busy) return
    if (!name.trim()) {
      setProblem(foldersCopy.names.REQUIRED)
      return field.current?.focus()
    }
    setBusy(true)
    const body = { name: name.trim(), color }
    const saved = tag
      ? await api.put<Tag>(tagPath(tag.id), body)
      : await api.post<Tag>(tagsPath, body)
    setBusy(false)
    if (!saved.ok) {
      setProblem(nameProblem(saved.error))
      return field.current?.focus()
    }
    onSaved(saved.data)
    onDone()
  }

  async function remove() {
    if (busy || !tag) return
    setBusy(true)
    const removed = await api.delete(tagPath(tag.id))
    setBusy(false)
    if (!removed.ok && removed.error.code !== "NOT_FOUND") {
      setAsks(false)
      return setProblem(placeProblem(removed.error))
    }
    onRemoved(tag)
    onDone()
  }

  if (asks && tag) {
    return (
      <div role="alertdialog" aria-describedby={`${id}-asks`}>
        <p id={`${id}-asks`} className="text-[13.5px]/5 text-ink">
          {copy.removal(tag.name, tag.folders)}
        </p>
        <div className="mt-3 flex gap-2.5">
          <button
            type="button"
            aria-disabled={busy || undefined}
            onClick={remove}
            className={cn(dialogButton("destructive"), small)}
          >
            {copy.yes}
          </button>
          <button
            type="button"
            autoFocus
            onClick={() => setAsks(false)}
            className={cn(dialogButton("quiet"), small)}
          >
            {copy.back}
          </button>
        </div>
      </div>
    )
  }
  return (
    <form
      noValidate
      aria-label={tag ? copy.editTag : copy.newTag}
      onSubmit={(event) => {
        event.preventDefault()
        void save()
      }}
    >
      <label htmlFor={`${id}-name`} className="block text-[13.5px]/5">
        {tag ? copy.editTag : copy.newTag}
      </label>
      <div className="mt-1.5 flex items-center gap-2.5">
        <input
          ref={field}
          id={`${id}-name`}
          autoFocus={!!tag}
          value={name}
          maxLength={longestTag}
          autoComplete="off"
          aria-invalid={problem ? true : undefined}
          aria-describedby={problem && `${id}-wrong`}
          onChange={(event) => {
            setName(event.target.value)
            setProblem(undefined)
          }}
          className={nameField}
        />
        <button
          type="submit"
          aria-disabled={busy || undefined}
          className={dialogButton("strong")}
        >
          {tag ? copy.save : copy.add}
        </button>
      </div>
      {problem && (
        <p
          id={`${id}-wrong`}
          role="alert"
          className="mt-1.5 text-[12.5px]/4.25 text-(--wrong)"
        >
          {problem}
        </p>
      )}
      <div role="radiogroup" aria-label={copy.color} className="mt-3 -ml-1 flex gap-1">
        {tagColors.map((each) => (
          <label
            key={each}
            title={copy.colors[each]}
            className="grid size-7 cursor-pointer place-items-center rounded-full outline-ring has-checked:inset-ring-2 has-checked:inset-ring-ink has-focus-visible:outline-2"
          >
            <input
              type="radio"
              name={`${id}-color`}
              aria-label={copy.colors[each]}
              checked={color === each}
              onChange={() => setColor(each)}
              className="sr-only"
            />
            <span
              className="size-4.5 rounded-full"
              style={{ background: tagTones[each] }}
            />
          </label>
        ))}
      </div>
      {tag && (
        <div className="mt-3.5 flex gap-2">
          <button
            type="button"
            onClick={() => setAsks(true)}
            className={cn(dialogButton("quiet"), small)}
          >
            {copy.remove}
          </button>
          <button
            type="button"
            onClick={onDone}
            className={cn(dialogButton("quiet"), small)}
          >
            {copy.back}
          </button>
        </div>
      )}
    </form>
  )
}
