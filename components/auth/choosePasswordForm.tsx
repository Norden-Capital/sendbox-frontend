"use client"

import { postApi } from "@/lib/callApi"

import { authCopy } from "./authCopy"
import {
  AuthForm,
  type AuthFormState,
  field,
  FormAlert,
  SubmitButton,
} from "./authForm"
import { AuthScreen } from "./authScreen"
import { EmailLink } from "./emailLink"
import {
  checkNewPassword,
  NewPasswordFields,
  type NewPasswordValues,
} from "./newPasswordFields"
import { LinkExpired } from "./notices"
import { problemState } from "./problems"
import { useGoToSignIn } from "./useGoToSignIn"

const copy = authCopy.choosePassword

/** The page for a new password, once its link was found to work. */
export function ChoosePassword() {
  return (
    <EmailLink
      checkAt="/api/auth/password/check"
      gone={<LinkExpired />}
      goneTitle={authCopy.linkExpired.title}
    >
      {(link) => <ChoosePasswordForm {...link} />}
    </EmailLink>
  )
}

/** `initial` and `values` only serve /preview. */
export function ChoosePasswordForm({
  email,
  code = "",
  onGone,
  initial,
  values,
}: {
  /** Whose password it is. */
  email: string
  /** From the link in the email. */
  code?: string
  /** The link turned out to be used up. */
  onGone?: () => void
  initial?: AuthFormState
  values?: NewPasswordValues
}) {
  const goToSignIn = useGoToSignIn()

  async function send(form: HTMLFormElement): Promise<AuthFormState | void> {
    const result = await postApi("/api/auth/password/reset", {
      code,
      password: field(form, "new-password").value,
    })
    if (result.ok) return goToSignIn(email, copy.done)
    if (result.error.code === "LINK_INVALID" && onGone) return onGone()
    return problemState(result.error, copy.noConnection, {
      password: "new-password",
    })
  }

  return (
    <AuthScreen title={copy.title} lead={copy.lead}>
      <AuthForm
        initial={initial}
        check={(form) => checkNewPassword(form, [email])}
        send={send}
      >
        {/* Tells password managers whose password this is. */}
        <input
          type="email"
          name="username"
          autoComplete="username"
          value={email}
          readOnly
          hidden
        />
        <NewPasswordFields labels={copy} values={values} />
        <FormAlert />
        <SubmitButton busyLabel={copy.busy}>{copy.button}</SubmitButton>
      </AuthForm>
    </AuthScreen>
  )
}
