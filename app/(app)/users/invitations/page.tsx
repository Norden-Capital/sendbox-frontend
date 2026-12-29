import type { Metadata } from "next"

import { SignedInPage } from "@/components/app/signedInPage"
import { invitationsCopy } from "@/components/invitations/invitationsCopy"
import { InvitationsPage } from "@/components/invitations/invitationsPage"

export const metadata: Metadata = { title: invitationsCopy.title }

export default function Page({
  searchParams,
}: PageProps<"/users/invitations">) {
  return (
    <SignedInPage path="/users/invitations" searchParams={searchParams}>
      <InvitationsPage />
    </SignedInPage>
  )
}
