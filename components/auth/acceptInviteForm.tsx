"use client"

import { postApi } from "@/lib/callApi"

import { usernameRule } from "./accountRules"
import { authCopy } from "./authCopy"
import {
  AuthForm,
  type AuthFormState,
  Field,
  field,
  type FieldErrors,
  FormAlert,
  SubmitButton,
} from "./authForm"
import { AuthScreen, Strong } from "./authScreen"
import { EmailLink } from "./emailLink"
import {
  checkNewPassword,
  NewPasswordFields,
  type NewPasswordValues,
} from "./newPasswordFields"
import { InvitationExpired } from "./notices"
import { problemState } from "./problems"
import { useGoToSignIn } from "./useGoToSignIn"

const copy = authCopy.acceptInvite

function checkUsername(username: string) {
  if (!username) return copy.usernameMissing
  if (!usernameRule.allowed.test(username)) return copy.usernameCharacters
  if (username.length < usernameRule.min) return copy.usernameShort
  if (username.length > usernameRule.max) return copy.usernameLong
}

function check(form: HTMLFormElement, email: string): FieldErrors {
  const username = field(form, "username").value.trim()
  const wrong = checkUsername(username)
  return {
    ...(wrong && { username: wrong }),
    ...checkNewPassword(form, [username, email]),
  }
}

/** The invitation page, once its link was found to work. */
export function AcceptInvite() {
  return (
    <EmailLink
      checkAt="/api/auth/invitation/check"
      gone={<InvitationExpired />}
      goneTitle={authCopy.invitationExpired.title}
    >
      {(link) => <AcceptInviteForm {...link} />}
    </EmailLink>
  )
}

/** `initial` and `values` only serve /preview. */
export function AcceptInviteForm({
  email,
  code = "",
  onGone,
  initial,
  values,
}: {
  /** The invited address. */
  email: string
  /** From the link in the email. */
  code?: string
  /** The link turned out to be used up. */
  onGone?: () => void
  initial?: AuthFormState
  values?: NewPasswordValues & { username: string }
}) {
  const goToSignIn = useGoToSignIn()

  async function send(form: HTMLFormElement): Promise<AuthFormState | void> {
    const result = await postApi("/api/auth/invitation/accept", {
      code,
      username: field(form, "username").value.trim(),
      password: field(form, "new-password").value,
    })
    if (result.ok) return goToSignIn(email, copy.done)
    if (result.error.code === "LINK_INVALID" && onGone) return onGone()
    return problemState(result.error, copy.noConnection, {
      password: "new-password",
    })
  }

  return (
    <AuthScreen
      title={copy.title}
      lead={
        <>
          {copy.lead} <Strong>{email}</Strong>.
        </>
      }
      legal={authCopy.legal.createAccount}
    >
      <AuthForm
        initial={initial}
        check={(form) => check(form, email)}
        send={send}
      >
        <Field
          label={copy.username}
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          placeholder={copy.usernamePlaceholder}
          defaultValue={values?.username}
          note={<p>{copy.usernameRule}</p>}
        />
        <NewPasswordFields labels={copy} values={values} />
        <FormAlert />
        <SubmitButton busyLabel={copy.busy}>{copy.button}</SubmitButton>
      </AuthForm>
    </AuthScreen>
  )
}
