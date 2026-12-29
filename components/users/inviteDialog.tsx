"use client"

import { ActionDialog } from "@/components/app/actionDialog"
import { api } from "@/components/app/api"
import { TextField } from "@/components/app/form"
import { say, sayProblem } from "@/components/app/messages"
import { formProblem } from "@/components/app/problems"
import type { Invitation } from "@/lib/people"

import { usePeople } from "./peopleContext"
import { usersCopy } from "./usersCopy"

const copy = usersCopy.inviteDialog

/** Enough to catch a slip. The backend decides. */
const looksLikeEmail = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/

export function InviteDialog({
  onClose,
  onInvited,
}: {
  onClose: () => void
  onInvited?: (invitation: Invitation) => void
}) {
  const { invitations } = usePeople()

  async function invite({ email }: Record<string, string>) {
    const result = await api.post<Invitation>("/api/invitations", {
      email: email.trim(),
    })
    if (!result.ok) return formProblem(result.error)

    const added = result.data
    // An expired invitation for the same address is replaced by the new one.
    invitations.change((list) => [
      added,
      ...list.filter((other) => other.email !== added.email),
    ])
    onInvited?.(added)
    if (added.emailStatus === "FAILED") sayProblem(copy.notSent(added.email))
    else say(copy.done(added.email))
  }

  return (
    <ActionDialog
      title={copy.title}
      text={copy.text}
      button={copy.button}
      busy={copy.busy}
      check={({ email }): Record<string, string> => {
        if (!email.trim()) return { email: "REQUIRED" }
        return looksLikeEmail.test(email.trim()) ? {} : { email: "INVALID" }
      }}
      send={invite}
      onClose={onClose}
    >
      <TextField
        label={copy.email}
        name="email"
        type="email"
        inputMode="email"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        placeholder={copy.placeholder}
        className="mt-3.75"
      />
    </ActionDialog>
  )
}
