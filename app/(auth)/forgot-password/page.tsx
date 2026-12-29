import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { authCopy } from "@/components/auth/authCopy"
import { CenteredShell } from "@/components/auth/centeredShell"
import { ForgotPasswordForm } from "@/components/auth/forgotPasswordForm"
import { forgotPasswordOpen } from "@/lib/settings"

export function generateMetadata(): Metadata {
  if (!forgotPasswordOpen) notFound()
  return { title: authCopy.forgotPassword.title }
}

export default function ForgotPasswordPage() {
  if (!forgotPasswordOpen) notFound()
  return (
    <CenteredShell>
      <ForgotPasswordForm />
    </CenteredShell>
  )
}
