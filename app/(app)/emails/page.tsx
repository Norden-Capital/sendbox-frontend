import type { Metadata } from "next"

import { SignedInPage } from "@/components/app/signedInPage"
import { emailsCopy } from "@/components/emails/emailsCopy"
import { emailsPages } from "@/components/emails/emailsPages"
import { SavedEmails } from "@/components/emails/savedEmails"
import { SavedModules } from "@/components/emails/savedModules"

export const metadata: Metadata = { title: emailsCopy.saved.tabTitle }

export default function Page({ searchParams }: PageProps<"/emails">) {
  return (
    <SignedInPage path={emailsPages.saved} searchParams={searchParams}>
      <SavedEmails>
        <SavedModules />
      </SavedEmails>
    </SignedInPage>
  )
}
