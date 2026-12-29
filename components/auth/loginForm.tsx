"use client"

import { useRef } from "react"

import { postApi } from "@/lib/callApi"
import { ownPath } from "@/lib/ownPath"
import { forgotPasswordOpen } from "@/lib/settings"

import { authCopy } from "./authCopy"
import {
  AuthForm,
  type AuthFormState,
  Field,
  field,
  type FieldErrors,
  FormAlert,
  PasswordField,
  SubmitButton,
} from "./authForm"
import { AuthNote, LabelLink, SignInScreen } from "./authScreen"
import { useCarryOver } from "./carryOver"
import { problemState } from "./problems"

const copy = authCopy.signIn

/** The same whatever name was typed, so it doesn't tell which accounts exist. */
const HINT_FROM_TRY = 3

function check(form: HTMLFormElement): FieldErrors {
  const errors: FieldErrors = {}
  if (!field(form, "identifier").value.trim()) {
    errors.identifier = copy.identifierMissing
  }
  if (!field(form, "password").value) errors.password = copy.passwordMissing
  return errors
}

/** `initial`, `values` and `previewNotice` only serve /preview. */
export function LoginForm({
  initial,
  values,
  previewNotice,
}: {
  initial?: AuthFormState
  values?: { identifier: string; password: string }
  previewNotice?: string
}) {
  const { email, setEmail, notice, setNotice } = useCarryOver()
  const area = useRef<HTMLDivElement>(null)
  const wrongTries = useRef(0)

  /** Only an email: the next page has no use for a username. */
  function carryEmailOver() {
    const form = area.current?.querySelector("form")
    const typed = form && field(form, "identifier").value.trim()
    if (typed?.includes("@")) setEmail(typed)
  }

  async function signIn(form: HTMLFormElement): Promise<AuthFormState | void> {
    setNotice("")
    const result = await postApi("/api/auth/sign-in", {
      identifier: field(form, "identifier").value.trim(),
      password: field(form, "password").value,
    })
    if (result.ok) {
      // A full load: nothing from before signing in stays in memory.
      const next = new URLSearchParams(location.search).get("next")
      location.replace(ownPath(next))
      return
    }
    if (result.error.code === "SIGN_IN_FAILED") {
      wrongTries.current++
      const hint = wrongTries.current >= HINT_FROM_TRY
      return {
        alert: {
          text: hint ? `${copy.wrong}\n${copy.pauseHint}` : copy.wrong,
          tone: "error",
          fields: ["identifier", "password"],
        },
      }
    }
    return problemState(result.error, copy.noConnection)
  }

  return (
    <SignInScreen title={copy.heading} lead={copy.lead}>
      <div ref={area}>
        <AuthForm
          initial={initial}
          notice={previewNotice ?? notice}
          check={check}
          send={signIn}
        >
          <Field
            label={copy.identifier}
            name="identifier"
            type="text"
            inputMode="email"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            placeholder={copy.identifierPlaceholder}
            defaultValue={values?.identifier ?? email}
          />
          <PasswordField
            label={copy.password}
            name="password"
            autoComplete="current-password"
            placeholder={copy.passwordPlaceholder}
            defaultValue={values?.password}
            labelLink={
              forgotPasswordOpen && (
                <LabelLink href="/forgot-password" onNavigate={carryEmailOver}>
                  {copy.forgot}
                </LabelLink>
              )
            }
          />
          <FormAlert />
          <SubmitButton busyLabel={copy.busy}>{copy.button}</SubmitButton>
        </AuthForm>
      </div>
      <AuthNote>{copy.noAccount}</AuthNote>
    </SignInScreen>
  )
}
