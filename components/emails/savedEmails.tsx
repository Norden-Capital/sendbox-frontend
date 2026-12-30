"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"

import { api } from "@/components/app/api"
import { dialogButton } from "@/components/app/dialog"
import { sayProblem } from "@/components/app/messages"
import { problemText } from "@/components/app/problems"
import { RemovalQuestion } from "@/components/app/removalQuestion"
import { useApi } from "@/components/app/useApi"
import { pageForAddress, pageFrom, useQuery } from "@/components/app/useQuery"
import { editorPage } from "@/components/editor/editorPages"
import { hasOpenWork, workSaved } from "@/components/editor/openWork"
import type { ApiError } from "@/lib/apiResult"
import { type Design, designCopyPath, designPath } from "@/lib/designs"
import type { Page } from "@/lib/people"

import { cardLink, EmailCard } from "./emailCard"
import { savedColor } from "./emailColors"
import { EmailOptions } from "./emailOptions"
import { emailsCopy } from "./emailsCopy"
import { emailsPages } from "./emailsPages"
import { cardGrid, useCardWidth } from "./useCardWidth"

const copy = emailsCopy.saved

/** As many as the API gives at once: every email comes with all that is in it. */
const size = 25

/** All saved emails, the last changed first. Without any, `children`. */
export function SavedEmails({ children }: { children: React.ReactNode }) {
  const [query, setQuery] = useQuery()
  const page = pageFrom(query)
  const { refresh, saving } = useLastSave()
  const { data, error, reload, change } = useApi<Page<Design>>(
    `/api/designs?kind=EMAIL&page=${page}&size=${size}`,
    { refresh }
  )
  const list = useCardWidth(!!data?.items.length)
  const heading = useRef<HTMLHeadingElement>(null)
  const [asked, setAsked] = useState<{ design: Design; open: boolean }>()
  /** The id of the email that is being copied or removed */
  const [busy, setBusy] = useState<string>()

  function say(error: ApiError) {
    sayProblem(error.code === "NOT_FOUND" ? copy.gone : problemText(error))
  }

  async function makeCopy({ id }: Design) {
    if (busy) return
    setBusy(id)
    const copied = await api.post<Design>(designCopyPath(id))
    setBusy(undefined)
    if (!copied.ok) say(copied.error)
    // The last changed is the first on the first page.
    if (copied.ok && page > 0) setQuery({ page: null })
    else reload()
  }

  async function remove({ id }: Design) {
    if (busy) return
    setBusy(id)
    const removed = await api.delete(designPath(id))
    setBusy(undefined)
    setAsked((old) => old && { ...old, open: false })
    if (!removed.ok) say(removed.error)
    if (!removed.ok && removed.error.code !== "NOT_FOUND") return
    // Its three dots are gone, so the keyboard goes on from the top.
    heading.current?.focus()
    if (page > 0 && data?.items.length === 1) {
      return setQuery({ page: pageForAddress(page - 1) }, true)
    }
    change((old) => ({
      ...old,
      items: old.items.filter((each) => each.id !== id),
      total: old.total - 1,
    }))
    reload()
  }

  if (error) {
    return (
      <div className="flex h-full flex-col items-center justify-center pb-20 text-center">
        <p className="text-[17px]/6 text-ink">{copy.problem}</p>
        <p className="mt-1">{problemText(error)}</p>
        <button
          type="button"
          onClick={reload}
          className={`mt-4 ${dialogButton("strong")}`}
        >
          {copy.again}
        </button>
      </div>
    )
  }
  if (!data) return null
  // The first one is just on its way.
  if (!data.total) return saving ? null : children

  const pages = Math.ceil(data.total / size)
  const go = (to: number) => setQuery({ page: pageForAddress(to) })
  return (
    <div className="relative flex min-h-full flex-col pt-3.5 pr-[calc(var(--edge)-8px)] pb-7.5 pl-1">
      <div className="flex items-center gap-2.5">
        <h1
          ref={heading}
          tabIndex={-1}
          className="text-[17px]/6 text-ink outline-none"
        >
          {copy.list}
        </h1>
        <p className="rounded-full bg-hover px-2.5 py-0.5 text-[13px]/5 text-ink">
          <span aria-hidden>{data.total}</span>
          <span className="sr-only">{copy.count(data.total)}</span>
        </p>
        <Link
          href={emailsPages.newEmail}
          className={`ml-auto ${dialogButton("strong")}`}
        >
          {copy.newEmail.name}
        </Link>
      </div>
      <ul ref={list} className={`mt-3 ${cardGrid}`}>
        {data.items.map((design) => (
          <EmailCard
            key={design.id}
            name={design.name}
            email={design.content}
            color={savedColor}
            title={
              <Link href={editorPage(design.id)} className={cardLink}>
                {design.name}
              </Link>
            }
            action={
              <EmailOptions
                name={design.name}
                onCopy={() => makeCopy(design)}
                onRemove={() => setAsked({ design, open: true })}
              />
            }
          />
        ))}
      </ul>
      {asked && (
        <RemovalQuestion
          open={asked.open}
          text={copy.removal(asked.design.name)}
          busy={busy === asked.design.id}
          onYes={() => remove(asked.design)}
          onCancel={() => setAsked({ ...asked, open: false })}
        />
      )}
      {(pages > 1 || page > 0) && (
        <nav
          aria-label={copy.pages}
          className="mt-8 flex items-center justify-center gap-3"
        >
          <Step off={page <= 0} onClick={() => go(Math.min(page, pages) - 1)}>
            {copy.before}
          </Step>
          <span>{copy.pageOf(page + 1, pages)}</span>
          <Step off={page >= pages - 1} onClick={() => go(page + 1)}>
            {copy.next}
          </Step>
        </nav>
      )}
    </div>
  )
}

function Step({ off, onClick, ...props }: { off: boolean } & React.ComponentProps<"button">) {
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

/** Whoever comes from the editor may be faster than the last save. */
function useLastSave() {
  const [refresh, setRefresh] = useState(0)
  const [saving, setSaving] = useState(true)
  useEffect(() => {
    let gone = false
    const wasOpen = hasOpenWork()
    void workSaved().then(() => {
      if (gone) return
      setSaving(false)
      if (wasOpen) setRefresh((n) => n + 1)
    })
    return () => {
      gone = true
      setSaving(true)
    }
  }, [])
  return { refresh, saving }
}
