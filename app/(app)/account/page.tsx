import type { Metadata } from "next"

import { accountCopy } from "@/components/account/accountCopy"
import { AccountPage } from "@/components/account/accountPage"
import { SignedInPage } from "@/components/app/signedInPage"

export const metadata: Metadata = { title: accountCopy.title }

export default function Page({ searchParams }: PageProps<"/account">) {
  return (
    <SignedInPage path="/account" searchParams={searchParams}>
      <AccountPage />
    </SignedInPage>
  )
}
