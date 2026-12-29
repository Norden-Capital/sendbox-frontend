import type { Metadata } from "next"

import { authCopy } from "@/components/auth/authCopy"
import { CenteredShell } from "@/components/auth/centeredShell"
import { ChoosePassword } from "@/components/auth/choosePasswordForm"

export const metadata: Metadata = {
  title: authCopy.choosePassword.title,
  // Opened with a code from an email: tell no other site about it.
  referrer: "no-referrer",
}

/** Opened from the link in the reset email. */
export default function ResetPasswordPage() {
  return (
    <CenteredShell>
      <ChoosePassword />
    </CenteredShell>
  )
}
