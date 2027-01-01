"use client"

import { useRef, useState } from "react"

import { api } from "@/components/app/api"
import { appCopy } from "@/components/app/appCopy"
import { problemText } from "@/components/app/problems"
import type { ApiError } from "@/lib/apiResult"
import type { Invitation } from "@/lib/people"

import type { Invitations } from "./useInvitations"
import { usersCopy } from "./usersCopy"

/** Enough to catch a slip. The backend decides. */
const looksLikeEmail = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/

/** Inviting somebody. It belongs to the page, so that what is typed outlives a search. */
export function useInvite(invitations: Invitations) {
  /** Only what isn't invited yet. After that, the address is in the invitation. */
  const [typed, setTyped] = useState("")
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string>()
  /** The last one from here, until somebody types again. Its email can still fail. */
  const [lastId, setLastId] = useState<string>()
  const last = invitations.data?.find(({ id }) => id === lastId)
  const email = !last ? typed : last.emailStatus === "SENT" ? "" : last.email
  const waits = useRef(false)

  function type(email: string) {
    setTyped(email)
    setProblem(undefined)
    setLastId(undefined)
  }

  async function send() {
    if (waits.current || last?.emailStatus === "SENDING") return
    const wanted = email.trim()
    const code = !wanted
      ? "REQUIRED"
      : looksLikeEmail.test(wanted)
        ? undefined
        : "INVALID"
    if (code) return setProblem(appCopy.fields.email[code])

    waits.current = true
    setBusy(true)
    setProblem(undefined)
    // It is there already, only its email never left.
    const answer =
      last?.emailStatus === "FAILED"
        ? await invitations.sendAgain(last.id)
        : await api.post<Invitation>("/api/invitations", { email: wanted })
    waits.current = false
    setBusy(false)
    if (!answer.ok) {
      setProblem(inviteProblem(answer.error))
      if (answer.error.code === "NOT_FOUND") {
        // Cancelled somewhere else, so the next try is a new invitation.
        setTyped(wanted)
        setLastId(undefined)
      }
      // It may be there all the same, for example when only the answer got lost.
      return invitations.reload()
    }
    invitations.add(answer.data)
    setLastId(answer.data.id)
    setTyped("")
  }

  const status = last?.emailStatus
  return {
    email,
    type,
    send,
    sending: busy || status === "SENDING",
    /** Who the last one went to */
    sentTo: !busy && status === "SENT" ? last?.email : undefined,
    failed: !busy && status === "FAILED" && !problem,
    problem:
      !busy && status === "FAILED" ? (problem ?? usersCopy.invite.notSent) : problem,
  }
}

export type Invite = ReturnType<typeof useInvite>

function inviteProblem(error: ApiError) {
  if (error.code === "INVITATION_PENDING") return usersCopy.invite.pending
  const code = error.errors?.email
  return (code && appCopy.fields.email[code]) || problemText(error)
}
