"use client"

import { authCopy } from "@/components/auth/authCopy"
import {
  AuthForm,
  type AuthFormState,
  FormAlert,
  SubmitButton,
} from "@/components/auth/authForm"
import { AuthScreen, Strong } from "@/components/auth/authScreen"
import { problemState } from "@/components/auth/problems"
import { signOut } from "@/components/auth/signOut"

const copy = authCopy.signedIn

/** All there is behind the sign-in for now: who is signed in, and the way out. */
export function SignedIn({
  username,
  email,
  initial,
}: {
  username: string
  email: string
  /** Only serves /preview. */
  initial?: AuthFormState
}) {
  async function leave(): Promise<AuthFormState | void> {
    const error = await signOut()
    if (error) return problemState(error, copy.noConnection)
    // A full load: nothing about this person stays in memory.
    location.replace("/login")
  }

  return (
    <AuthScreen
      title={copy.title}
      lead={
        <>
          <Strong>{username}</Strong>
          <br />
          <span className="wrap-anywhere">{email}</span>
        </>
      }
    >
      <AuthForm initial={initial} send={leave}>
        <FormAlert className="text-center" />
        <SubmitButton tone="quiet" busyLabel={copy.busy}>
          {copy.button}
        </SubmitButton>
      </AuthForm>
    </AuthScreen>
  )
}
