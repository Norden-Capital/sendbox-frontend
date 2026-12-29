import type { Metadata } from "next"

import { authCopy } from "@/components/auth/authCopy"
import { CenteredShell } from "@/components/auth/centeredShell"
import { ForgotPasswordForm } from "@/components/auth/forgotPasswordForm"

export const metadata: Metadata = { title: authCopy.forgotPassword.title }

export default function ForgotPasswordPage() {
  return (
    <CenteredShell>
      <ForgotPasswordForm />
    </CenteredShell>
  )
}
