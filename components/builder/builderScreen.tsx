"use client"

import Link from "next/link"
import { useCallback, useEffect, useState } from "react"

import { dialogButton } from "@/components/app/dialog"
import { useFrame } from "@/components/app/frameContext"
import { problemText } from "@/components/app/problems"
import { editorCopy } from "@/components/editor/editorCopy"
import { type Beginning, idInAddress } from "@/components/emails/emailsPages"
import { useWayBack } from "@/components/emails/wayBack"
import type { ApiError } from "@/lib/apiResult"

import { Builder, Ground } from "./builder"
import { beginEmail, type Opened, openEmail } from "./openEmail"

/** A draft was thrown away just now. */
export type Undo = { key?: string; putBack: () => void }

/** For opening it again */
export type Again = {
  /** Another draft than the newest, by its key */
  show?: string
  undo?: Undo
}

const nothing: Beginning = {}

/**
 * Opens what the address says each time somebody comes here, as the page stays in
 * memory after leaving it.
 *
 * @param begins for the page of a new email
 */
export function BuilderScreen({ begins }: { begins?: Beginning }) {
  const [visit, setVisit] = useState<{ count: number } & Again>({ count: 0 })
  const again = useCallback(
    (how?: Again) => setVisit(({ count }) => ({ ...how, count: count + 1 })),
    []
  )
  useEffect(() => () => again(), [again])
  useEffect(() => {
    // The same after the browser's back button
    const show = ({ persisted }: PageTransitionEvent) => persisted && again()
    window.addEventListener("pageshow", show)
    return () => window.removeEventListener("pageshow", show)
  }, [again])
  return (
    <Opening
      // The page is the same one for every new email.
      key={[visit.count, begins?.module, begins?.folder].join(" ")}
      begins={begins}
      {...visit}
      onOpenAgain={again}
    />
  )
}

function Opening({
  begins,
  show,
  undo,
  onOpenAgain,
}: Again & { begins?: Beginning; onOpenAgain: (how?: Again) => void }) {
  const { id: person } = useFrame().me
  // What a new one begins with is there at once.
  const [opened, setOpened] = useState<Opened | ApiError | undefined>(() =>
    begins && !idInAddress() ? beginEmail(begins) : undefined
  )
  const [waits] = useState(!opened)
  const { module, folder } = begins ?? nothing
  useEffect(() => {
    let gone = false
    // Somebody came back to a new email that has been saved since: never an empty one
    // in its place, also not for a moment.
    if (idInAddress()) {
      queueMicrotask(() => {
        if (!gone) setOpened((now) => (isUntouched(now) ? undefined : now))
      })
    }
    void openEmail(person, { module, folder }, show).then((found) => {
      if (!gone && found) setOpened(found)
    })
    return () => {
      gone = true
    }
  }, [person, module, folder, show])
  if (opened && !("work" in opened)) {
    return (
      <Ground>
        <NotOpened error={opened} onOpenAgain={onOpenAgain} />
      </Ground>
    )
  }
  return (
    <Builder
      // The one that waits for the email stays when it comes.
      key={waits ? "waits" : (opened?.saved?.id ?? opened?.draft?.key ?? "new")}
      opened={opened}
      undo={undo}
      onOpenAgain={onOpenAgain}
    />
  )
}

/** A new one, from before anything was found */
const isUntouched = (opened: Opened | ApiError | undefined) =>
  !!opened && "work" in opened && !opened.saved && !opened.draft

function NotOpened({
  error,
  onOpenAgain,
}: {
  error: ApiError
  onOpenAgain: () => void
}) {
  const wayBack = useWayBack()
  const words = editorCopy.open
  // 400: the address has something that can't be an email.
  const gone = error.status === 404 || error.status === 400
  return (
    <main className="absolute inset-0 grid place-content-center justify-items-center gap-4 pb-20 text-center">
      <div>
        <h1 className="text-[17px]/6 text-ink">{gone ? words.gone : words.problem}</h1>
        <p className="mt-1">{gone ? words.goneText : problemText(error)}</p>
      </div>
      {!gone && (
        <button
          type="button"
          onClick={() => onOpenAgain()}
          className={dialogButton("strong")}
        >
          {words.again}
        </button>
      )}
      <Link href={wayBack} className={dialogButton(gone ? "strong" : "quiet")}>
        {words.back}
      </Link>
    </main>
  )
}
