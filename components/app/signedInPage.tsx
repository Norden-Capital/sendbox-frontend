import { Suspense } from "react"

import { requireMe } from "@/lib/session"

import { InFrame } from "./inFrame"

type SearchParams = Promise<Record<string, string | string[] | undefined>>

/**
 * Every page behind the sign-in. The page itself is there at once; who isn't
 * signed in is sent to /login beside it, and comes back to the same address.
 */
export function SignedInPage({
  path,
  searchParams,
  children,
}: {
  path: string
  searchParams: SearchParams
  children: React.ReactNode
}) {
  return (
    <>
      <Suspense>
        <SignInFirst path={path} searchParams={searchParams} />
      </Suspense>
      <Suspense>
        <InFrame>{children}</InFrame>
      </Suspense>
    </>
  )
}

async function SignInFirst({
  path,
  searchParams,
}: {
  path: string
  searchParams: SearchParams
}) {
  const query = new URLSearchParams()
  for (const [name, value] of Object.entries(await searchParams)) {
    for (const one of [value ?? []].flat()) query.append(name, one)
  }
  await requireMe(query.size ? `${path}?${query}` : path)
  return null
}
