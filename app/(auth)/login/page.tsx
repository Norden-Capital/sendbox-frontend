import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { Suspense } from "react"

import { authCopy } from "@/components/auth/authCopy"
import { LoginForm } from "@/components/auth/loginForm"
import { SplitShell } from "@/components/auth/splitShell"
import { getMe } from "@/lib/session"

export const metadata: Metadata = { title: authCopy.signIn.title }

export default function LoginPage() {
  return (
    <>
      <Suspense>
        <SkipIfSignedIn />
      </Suspense>
      <SplitShell>
        <LoginForm />
      </SplitShell>
    </>
  )
}

/** Apart from the page, which doesn't have to wait for the answer. */
async function SkipIfSignedIn() {
  const me = await getMe()
  if (me.ok) redirect("/")
  return null
}
