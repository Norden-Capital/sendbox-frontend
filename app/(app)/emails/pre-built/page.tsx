import type { Metadata } from "next"

import { SignedInPage } from "@/components/app/signedInPage"
import { emailsCopy } from "@/components/emails/emailsCopy"
import { emailsPages } from "@/components/emails/emailsPages"
import { PreBuiltEmails } from "@/components/emails/preBuiltEmails"

export const metadata: Metadata = { title: emailsCopy.preBuilt.tabTitle }

export default function Page({ searchParams }: PageProps<"/emails/pre-built">) {
  return (
    <SignedInPage path={emailsPages.preBuilt} searchParams={searchParams}>
      <PreBuiltEmails />
    </SignedInPage>
  )
}
