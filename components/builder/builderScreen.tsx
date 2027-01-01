"use client"

import Link from "next/link"
import { useCallback, useEffect, useState } from "react"

import { dialogButton } from "@/components/app/dialog"
import { useFrame } from "@/components/app/frameContext"
import { problemText } from "@/components/app/problems"
import { editorCopy } from "@/components/editor/editorCopy"
import { useSavedPlace } from "@/components/emails/savedPlace"
import type { ApiError } from "@/lib/apiResult"
import type { Work } from "@/lib/designs"

import { Builder, Ground } from "./builder"
import { idInAddress } from "./builderPages"
import { type Opened, openEmail } from "./openEmail"

/**
 * Opens what the address says each time somebody comes here, as the page stays in
 * memory after leaving it. The old editor does the same.
 */
export function BuilderScreen({ start }: { start?: Work }) {
  const [visit, setVisit] = useState(0)
  const again = useCallback(() => setVisit((n) => n + 1), [])
  useEffect(() => again, [again])
  useEffect(() => {
    // The same after the browser's back button
    const show = ({ persisted }: PageTransitionEvent) => persisted && again()
    window.addEventListener("pageshow", show)
    return () => window.removeEventListener("pageshow", show)
  }, [again])
  return <Opening key={visit} start={start} onOpenAgain={again} />
}

function Opening({ start, onOpenAgain }: { start?: Work; onOpenAgain: () => void }) {
  const { id: person } = useFrame().me
  const [opened, setOpened] = useState<Opened | ApiError | undefined>(() =>
    start && !idInAddress() ? { work: start } : undefined
  )
  const [waits] = useState(!opened)
  useEffect(() => {
    let gone = false
    void openEmail(person).then((found) => {
      if (!gone && found) setOpened(found)
    })
    return () => {
      gone = true
    }
  }, [person])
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
      onOpenAgain={onOpenAgain}
    />
  )
}

function NotOpened({
  error,
  onOpenAgain,
}: {
  error: ApiError
  onOpenAgain: () => void
}) {
  const savedPlace = useSavedPlace()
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
        <button type="button" onClick={onOpenAgain} className={dialogButton("strong")}>
          {words.again}
        </button>
      )}
      <Link
        href={savedPlace}
        className={dialogButton(gone ? "strong" : "quiet")}
      >
        {words.back}
      </Link>
    </main>
  )
}
