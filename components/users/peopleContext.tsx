"use client"

import { usePathname } from "next/navigation"
import { createContext, useContext } from "react"

import { FrameContext } from "@/components/app/frameContext"
import { useApi } from "@/components/app/useApi"
import type { Invitation, Page, User } from "@/lib/people"

const isSending = (invitations: Invitation[]) =>
  invitations.some(({ emailStatus }) => emailStatus === "SENDING")

/** What both tabs of the Users page show: how many people, and the invitations. */
function useCounts() {
  // Members may not ask, and on the way to the sign-in there is nobody yet.
  const mayAsk = useContext(FrameContext)?.me.role === "OWNER"
  // Asked again when somebody goes from one tab to the other.
  const refresh = usePathname()

  const everyone = useApi<Page<User>>(mayAsk ? "/api/users?size=1" : null, {
    refresh,
  })
  const active = useApi<Page<User>>(
    mayAsk ? "/api/users?status=ACTIVE&size=1" : null,
    { refresh }
  )
  const invitations = useApi<Invitation[]>(mayAsk ? "/api/invitations" : null, {
    refresh,
    unfinished: isSending,
  })

  return {
    everyone: everyone.data?.total,
    active: active.data?.total,
    /** For after somebody was turned on or off. */
    countActiveAgain: active.reload,
    invitations,
    notSent: invitations.data?.filter(
      ({ emailStatus }) => emailStatus === "FAILED"
    ).length,
  }
}

const PeopleContext = createContext<ReturnType<typeof useCounts> | null>(null)

export function PeopleProvider({ children }: { children: React.ReactNode }) {
  return <PeopleContext value={useCounts()}>{children}</PeopleContext>
}

export function usePeople() {
  const people = useContext(PeopleContext)
  if (!people) throw new Error("Only for the tabs of the Users page.")
  return people
}
