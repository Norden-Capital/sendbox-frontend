"use client"

import { useState } from "react"

import { lowerFirst, useDates } from "@/components/app/dates"
import { sayProblem } from "@/components/app/messages"
import { problemText } from "@/components/app/problems"
import { Question } from "@/components/app/question"
import {
  CloseIcon,
  DangerIcon,
  SmsIcon,
  TickCircleIcon,
} from "@/components/icons/iconsax"
import type { ApiError } from "@/lib/apiResult"
import type { Invitation } from "@/lib/people"

import { hintIfCut, picture, PlainBadge, quietButton, said, twoLines } from "./badge"
import type { Invitations } from "./useInvitations"
import { usersCopy } from "./usersCopy"
import { useSecondsLeft } from "./useSecondsLeft"

const copy = usersCopy.invitation
const question = usersCopy.questions.cancel

/** Somebody who was invited and has no account yet. */
export function InvitationBadge({
  invitation,
  invitations,
  onGone,
}: {
  invitation: Invitation
  invitations: Invitations
  /** Its buttons are gone, so the keyboard goes on somewhere else. */
  onGone: () => void
}) {
  const { id, email, emailStatus, createdAt, expiresAt, expired } = invitation
  const dates = useDates()
  const [doing, setDoing] = useState<"sending" | "cancelling">()
  const [asking, setAsking] = useState(false)
  const [problem, setProblem] = useState<string>()
  /** The API takes no second email before this moment. */
  const [soon, setSoon] = useState<{ until: number; seconds: number }>()
  /** "Sent again just now" stays for a minute. */
  const [newUntil, setNewUntil] = useState<number>()
  const wait = useSecondsLeft(soon?.until)
  const isNew = useSecondsLeft(newUntil) > 0

  function say(error: ApiError) {
    if (error.code === "NOT_FOUND") {
      sayProblem(copy.gone)
      invitations.drop(id)
      return onGone()
    }
    if (error.code === "TOO_SOON") {
      const seconds = error.retryAfter ?? 60
      return setSoon({ until: Date.now() + seconds * 1_000, seconds })
    }
    setProblem(problemText(error))
  }

  async function sendAgain() {
    if (doing || emailStatus === "SENDING") return
    setDoing("sending")
    const sent = await invitations.sendAgain(id)
    setDoing(undefined)
    if (!sent.ok) return say(sent.error)
    setSoon(undefined)
    setNewUntil(Date.now() + 60_000)
    invitations.add(sent.data)
  }

  async function cancel() {
    if (doing) return
    setDoing("cancelling")
    const cancelled = await invitations.cancel(id)
    setDoing(undefined)
    setAsking(false)
    if (!cancelled.ok) return say(cancelled.error)
    invitations.drop(id)
    onGone()
  }

  const sending = doing === "sending" || emailStatus === "SENDING"
  const failed = !sending && emailStatus === "FAILED"
  const sentAgain = !sending && !failed && isNew
  const Icon = failed ? DangerIcon : sentAgain ? TickCircleIcon : SmsIcon

  function state() {
    if (sending) return usersCopy.sending
    if (failed) return copy.notSent
    if (sentAgain) return copy.sentAgain
    const minutes = dates.minutesUntil(expiresAt)
    if (expired || minutes <= 0) return copy.ended
    return minutes < 24 * 60
      ? copy.worksHours(Math.floor(minutes / 60))
      : copy.worksDays(dates.daysUntil(expiresAt))
  }
  const tooSoon = (retryAfter: number) => problemText({ code: "TOO_SOON", retryAfter })

  return (
    // What went wrong is read by then. The buttons in the question count too.
    <PlainBadge onClick={() => setProblem(undefined)}>
      <span className={picture}>
        <Icon className="size-14.5 text-icon" />
      </span>
      <h2 onPointerEnter={hintIfCut} className={`text-[15px]/5 text-ink ${twoLines}`}>
        {email}
      </h2>
      {/* A little wider, so that "23 more hours" stays on one line in the narrowest badge */}
      <p role="status" className={`-mr-2.5 ${said}`}>
        {soon && wait > 0 ? (
          <>
            {/* Read out once, not every second */}
            <span className="sr-only">{tooSoon(soon.seconds)}</span>
            <span aria-hidden>{tooSoon(wait)}</span>
          </>
        ) : (
          (problem ?? (
            <>
              {copy.invited(lowerFirst(dates.day(createdAt)))}
              <br />
              {state()}
            </>
          ))
        )}
      </p>
      <div className="mt-3 grid shrink-0 grid-cols-[1.35fr_1fr] gap-1.5">
        <button
          type="button"
          aria-disabled={sending || undefined}
          onClick={sendAgain}
          className={quietButton}
        >
          {copy.again}
        </button>
        <button type="button" onClick={() => setAsking(true)} className={quietButton}>
          {copy.cancel}
        </button>
      </div>
      <Question
        words={question}
        text={question.text(email)}
        Icon={CloseIcon}
        open={asking}
        busy={doing === "cancelling"}
        onYes={cancel}
        onCancel={() => setAsking(false)}
      />
    </PlainBadge>
  )
}
