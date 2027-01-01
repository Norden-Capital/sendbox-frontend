"use client"

import { AlertDialog } from "@base-ui/react/alert-dialog"
import { memo, useState } from "react"

import { DialogBox, dialogButton } from "@/components/app/dialog"
import { SearchNormalIcon } from "@/components/icons/iconsaxLinear"
import type { Email } from "@/lib/email/model"
import {
  type ReadyMade,
  readyMadeAsEmail,
  readyMadeIn,
} from "@/lib/email/modules/readyMade"
import { cn } from "@/lib/utils"

import { editorCopy } from "./editorCopy"
import { field, input } from "./fields/rows"
import { halfOf, Piece } from "./piece"

const copy = editorCopy.preBuilt

const emails = readyMadeIn("full")

/** Finished emails. One of them takes the place of all that is there. */
export const FinishedEmails = memo(function FinishedEmails({
  isEmpty,
  onUse,
  room,
}: {
  /** Then there is nothing to lose, and no question. */
  isEmpty: boolean
  onUse: (email: Email) => void
  /** How wide two pictures can be, in px */
  room: number
}) {
  const [search, setSearch] = useState("")
  const [asked, setAsked] = useState<ReadyMade>()
  const [asking, setAsking] = useState(false)
  const wanted = search.trim().toLowerCase()
  const found = emails.filter(({ name }) => name.toLowerCase().includes(wanted))
  const use = (email: ReadyMade) => {
    if (isEmpty) return onUse(structuredClone(readyMadeAsEmail(email)))
    setAsked(email)
    setAsking(true)
  }
  return (
    <>
      <div className="set-search sticky top-0 z-2 bg-(--dialog) px-4.5 pt-3.5 pb-3.5">
        <div className={field}>
          <SearchNormalIcon />
          <input
            type="search"
            aria-label={copy.search}
            placeholder={copy.search}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className={cn(input, "[&::-webkit-search-cancel-button]:hidden")}
          />
        </div>
      </div>
      {!found.length && (
        <p role="status" className="set-tip px-4.5 text-muted-foreground">
          {copy.nothing}
        </p>
      )}
      <ul className="set-pieces set-alone grid grid-cols-2 gap-x-2.5 gap-y-4.5 px-4.5 pb-4.5">
        {found.map((each) => (
          <li key={each.id} className="set-piece group relative min-w-0">
            <Piece
              email={readyMadeAsEmail(each)}
              name={each.name}
              width={halfOf(room)}
              most={208}
              className="group-focus-within:shadow-[0_0_0_3px_var(--aim)] group-hover:shadow-[0_0_0_3px_var(--aim)]"
            />
            <button
              type="button"
              aria-label={`${copy.use}: ${each.name}`}
              onClick={() => use(each)}
              className="absolute inset-x-2 top-41 h-9 cursor-pointer rounded-[11px] bg-[#161515] text-[13.5px]/5 text-white opacity-0 shadow-[0_0_0_1.5px_rgb(255_255_255/0.5),0_8px_18px_-6px_rgb(0_0_0/0.6)] outline-offset-3 outline-white group-focus-within:opacity-100 group-hover:opacity-100 focus-visible:outline-2"
            >
              {copy.use}
            </button>
            <span className="mt-1.75 block truncate text-[13px]/4.25">{each.name}</span>
          </li>
        ))}
      </ul>
      <AlertDialog.Root open={asking} onOpenChange={setAsking}>
        <DialogBox
          title={copy.ask.title}
          text={copy.ask.text(asked?.name ?? "")}
          cancel={copy.ask.keep}
        >
          <button
            type="button"
            onClick={() => {
              setAsking(false)
              if (asked) onUse(structuredClone(readyMadeAsEmail(asked)))
            }}
            className={dialogButton("strong")}
          >
            {copy.ask.replace}
          </button>
        </DialogBox>
      </AlertDialog.Root>
    </>
  )
})
