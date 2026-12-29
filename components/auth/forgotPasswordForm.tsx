"use client"

import { useEffect, useLayoutEffect, useState } from "react"

import { DirectInboxIcon } from "@/components/icons/iconsax"
import { postApi } from "@/lib/callApi"

import { authCopy } from "./authCopy"
import {
  AuthForm,
  type AuthFormState,
  checkEmail,
  EmailField,
  field,
  FormAlert,
  SubmitButton,
} from "./authForm"
import { AuthLink, AuthLinks, AuthScreen, BackToSignIn, Strong } from "./authScreen"
import { useCarryOver } from "./carryOver"
import { problemState } from "./problems"

/** The backend sends at most one email a minute to the same address, and doesn't say so. */
const BETWEEN_EMAILS_MS = 60_000

/** The answer is the same whether or not the address has an account. */
async function requestLink(email: string): Promise<AuthFormState | void> {
  const result = await postApi("/api/auth/password/forgot", { email })
  if (!result.ok) {
    return problemState(result.error, authCopy.forgotPassword.noConnection)
  }
}

/** `initial` and `value` only serve /preview. */
export function ForgotPasswordForm({
  initial,
  value,
}: {
  initial?: AuthFormState
  value?: string
}) {
  const copy = authCopy.forgotPassword
  const { email, setEmail } = useCarryOver()
  const [sent, setSent] = useState<{ to: string; at: number }>()

  // The router keeps the pages it hides: start with the form next time.
  useLayoutEffect(() => () => setSent(undefined), [])

  if (sent) {
    return (
      <CheckInbox
        email={sent.to}
        sentAt={sent.at}
        onAnother={() => setSent(undefined)}
      />
    )
  }

  async function send(form: HTMLFormElement) {
    const typed = field(form, "email").value.trim()
    const problem = await requestLink(typed)
    if (problem) return problem
    setEmail(typed)
    setSent({ to: typed, at: Date.now() })
  }

  return (
    <AuthScreen title={copy.title} lead={copy.lead}>
      <AuthForm
        initial={initial}
        check={(form) => checkEmail(field(form, "email"))}
        send={send}
      >
        <EmailField defaultValue={value ?? email} />
        <FormAlert />
        <SubmitButton busyLabel={copy.busy}>{copy.button}</SubmitButton>
      </AuthForm>
      <AuthLinks>
        <BackToSignIn />
      </AuthLinks>
    </AuthScreen>
  )
}

/** Follows the form above, whether or not the address has an account. */
export function CheckInbox({
  email,
  sentAt = 0,
  sentAgain = false,
  onAnother,
}: {
  email: string
  /** When the first email was asked for. */
  sentAt?: number
  /** Only serves /preview. */
  sentAgain?: boolean
  onAnother?: () => void
}) {
  const copy = authCopy.checkInbox
  const [lastSent, setLastSent] = useState(sentAt)
  const [again, setAgain] = useState(sentAgain)

  useEffect(() => {
    if (!again || sentAgain) return
    const ready = setTimeout(() => setAgain(false), BETWEEN_EMAILS_MS)
    return () => clearTimeout(ready)
  }, [again, sentAgain])

  async function sendAgain(): Promise<AuthFormState | void> {
    const wait = lastSent + BETWEEN_EMAILS_MS - Date.now()
    if (wait > 0) {
      const text = authCopy.problems.tooSoon(wait / 1000)
      return { alert: { text, tone: "note" } }
    }
    const problem = await requestLink(email)
    if (problem) return problem
    setLastSent(Date.now())
    setAgain(true)
    return {}
  }

  return (
    <AuthScreen
      icon={DirectInboxIcon}
      title={copy.title}
      lead={
        <>
          {copy.lead[0]}
          <Strong>{email}</Strong>
          {copy.lead[1]}
        </>
      }
    >
      <AuthForm send={sendAgain}>
        <FormAlert className="text-center" />
        <SubmitButton tone="quiet" busyLabel={copy.busy} resting={again}>
          {again ? copy.sent : copy.button}
        </SubmitButton>
      </AuthForm>
      <AuthLinks>
        <BackToSignIn />
        <AuthLink
          href="/forgot-password"
          onNavigate={(event) => {
            if (!onAnother) return
            event.preventDefault()
            onAnother()
          }}
        >
          {copy.another}
        </AuthLink>
      </AuthLinks>
    </AuthScreen>
  )
}
