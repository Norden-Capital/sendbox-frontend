import type { Metadata } from "next"

import { AcceptInvite } from "@/components/auth/acceptInviteForm"
import { authCopy } from "@/components/auth/authCopy"
import { CenteredShell } from "@/components/auth/centeredShell"

export const metadata: Metadata = {
  title: authCopy.acceptInvite.title,
  // Opened with a code from an email: tell no other site about it.
  referrer: "no-referrer",
}

/** Opened from the link in the invitation email. */
export default function AcceptInvitePage() {
  return (
    <CenteredShell>
      <AcceptInvite />
    </CenteredShell>
  )
}
