"use client"

import { ActionDialog } from "@/components/app/actionDialog"
import { api } from "@/components/app/api"
import { FieldGrid, TextField } from "@/components/app/form"
import { say, sayProblem } from "@/components/app/messages"
import { formProblem } from "@/components/app/problems"
import type { ResetLink, User, UserDetails } from "@/lib/people"

import { checkUsername } from "./checkUsername"
import { usersCopy as copy } from "./usersCopy"

export type UserDialogName = "edit" | "reset" | "signOut" | "turnOff"

type Props = {
  user: User
  /** The link sent before, if it still works. */
  openLink?: ResetLink | null
  /** What is new about them, once it is saved. */
  onChanged: (change: Partial<UserDetails>) => void
  onClose: () => void
}

/** Everything the owner can do for somebody that needs a question or a form first. */
export const userDialogs: Record<UserDialogName, React.ComponentType<Props>> = {
  edit({ user, onChanged, onClose }) {
    const text = copy.editDialog
    return (
      <ActionDialog
        title={text.title}
        text={text.text(user.username)}
        note={text.note}
        button={text.button}
        busy={text.busy}
        row={user.id}
        check={({ username }) => checkUsername(username.trim())}
        send={async ({ username, firstName, lastName }) => {
          const result = await api.put<UserDetails>(`/api/users/${user.id}`, {
            username: username.trim(),
            firstName: firstName.trim() || null,
            lastName: lastName.trim() || null,
          })
          if (!result.ok) return formProblem(result.error)
          onChanged(result.data)
          say(text.done(result.data.username))
        }}
        onClose={onClose}
      >
        <TextField
          label={text.username}
          name="username"
          defaultValue={user.username}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          className="mt-3.75"
        />
        <FieldGrid className="mt-3.25">
          <TextField
            label={text.firstName}
            name="firstName"
            defaultValue={user.firstName ?? ""}
            autoComplete="off"
          />
          <TextField
            label={text.lastName}
            name="lastName"
            defaultValue={user.lastName ?? ""}
            autoComplete="off"
          />
        </FieldGrid>
      </ActionDialog>
    )
  },

  reset({ user, openLink, onChanged, onClose }) {
    const text = copy.resetDialog
    return (
      <ActionDialog
        title={text.title(user.username)}
        text={text.text(user.email)}
        note={openLink?.emailStatus === "SENT" ? text.replaces : undefined}
        button={text.button}
        busy={text.busy}
        row={user.id}
        send={async () => {
          const result = await api.post<ResetLink>(
            `/api/users/${user.id}/password-reset`
          )
          if (!result.ok) return formProblem(result.error)
          onChanged({ passwordReset: result.data })
          if (result.data.emailStatus === "FAILED") sayProblem(text.notSent)
          else say(text.done(user.email))
        }}
        onClose={onClose}
      />
    )
  },

  signOut({ user, onClose }) {
    const text = copy.signOutDialog
    return (
      <ActionDialog
        title={text.title(user.username)}
        text={text.text}
        button={text.button}
        busy={text.busy}
        row={user.id}
        send={async () => {
          const result = await api.post(`/api/users/${user.id}/sign-out`)
          if (!result.ok) return formProblem(result.error)
          say(text.done(user.username))
        }}
        onClose={onClose}
      />
    )
  },

  turnOff({ user, onChanged, onClose }) {
    const text = copy.turnOffDialog
    return (
      <ActionDialog
        title={text.title(user.username)}
        text={text.text}
        button={text.button}
        busy={text.busy}
        risk
        row={user.id}
        send={async () => {
          const result = await api.post(`/api/users/${user.id}/turn-off`)
          if (!result.ok) return formProblem(result.error)
          onChanged({ status: "OFF", passwordReset: null })
          say(text.done(user.username))
        }}
        onClose={onClose}
      />
    )
  },
}
