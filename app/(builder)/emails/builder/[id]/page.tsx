import type { Metadata } from "next"

import { builderCopy } from "@/components/builder/builderCopy"
import { builderPage } from "@/components/builder/builderPages"
import { BuilderScreen } from "@/components/builder/builderScreen"
import { requireMe } from "@/lib/session"

export const metadata: Metadata = { title: builderCopy.title }

export const instant = false

/** A saved email. The browser asks for it: see openEmail.ts. */
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireMe(builderPage((await params).id))
  return <BuilderScreen />
}
