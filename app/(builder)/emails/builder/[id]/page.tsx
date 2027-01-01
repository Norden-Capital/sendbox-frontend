import type { Metadata } from "next"

import { builderCopy } from "@/components/builder/builderCopy"
import { BuilderScreen } from "@/components/builder/builderScreen"
import { savedEmail } from "@/components/emails/emailsPages"
import { requireMe } from "@/lib/session"

export const metadata: Metadata = { title: builderCopy.title }

export const instant = false

/** A saved email. The browser asks for it: see openEmail.ts. */
export default async function Page({ params }: PageProps<"/emails/builder/[id]">) {
  await requireMe(savedEmail((await params).id))
  return <BuilderScreen />
}
