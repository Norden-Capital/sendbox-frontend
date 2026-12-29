import type { Metadata } from "next"

import { SignedInPage } from "@/components/app/signedInPage"
import { usersCopy } from "@/components/users/usersCopy"
import { UsersPage } from "@/components/users/usersPage"

export const metadata: Metadata = { title: usersCopy.title }

export default function Page({ searchParams }: PageProps<"/users">) {
  return (
    <SignedInPage path="/users" searchParams={searchParams}>
      <UsersPage />
    </SignedInPage>
  )
}
