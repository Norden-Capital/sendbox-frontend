"use client"

import { useCallback } from "react"

import { api } from "@/components/app/api"
import { useApi } from "@/components/app/useApi"
import type { Invitation } from "@/lib/people"

const isSending = (invitations: Invitation[]) =>
  invitations.some(({ emailStatus }) => emailStatus === "SENDING")

/** All open invitations, the newest first. Asks again while an email is on its way. */
export function useInvitations() {
  const { data, error, change, reload } = useApi<Invitation[]>("/api/invitations", {
    unfinished: isSending,
  })

  /** Also instead of an older one for the same address. */
  const add = useCallback(
    (added: Invitation) => {
      change((list) => {
        const same = (other: Invitation) =>
          other.id === added.id || other.email === added.email
        return list.some(same)
          ? list.map((other) => (same(other) ? added : other))
          : [added, ...list]
      })
      // An answer that is on its way may be older than this.
      reload()
    },
    [change, reload]
  )

  const drop = useCallback(
    (id: string) => {
      change((list) => list.filter((other) => other.id !== id))
      reload()
    },
    [change, reload]
  )

  return { data, error, reload, add, drop, sendAgain, cancel }
}

export type Invitations = ReturnType<typeof useInvitations>

const sendAgain = (id: string) => api.post<Invitation>(`/api/invitations/${id}/resend`)

const cancel = (id: string) => api.delete(`/api/invitations/${id}`)
