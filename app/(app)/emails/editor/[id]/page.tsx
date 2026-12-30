import type { Metadata } from "next"

import { SignedInPage } from "@/components/app/signedInPage"
import { EditorScreen } from "@/components/editor/editorScreen"
import { editorPage } from "@/components/editor/editorPages"
import { emailsCopy } from "@/components/emails/emailsCopy"

export const metadata: Metadata = { title: emailsCopy.oneEmail }

/** A saved email. The browser asks for it: see openDesign.ts. */
export default async function Page({
  params,
  searchParams,
}: PageProps<"/emails/editor/[id]">) {
  const { id } = await params
  return (
    <SignedInPage path={editorPage(id)} searchParams={searchParams}>
      <EditorScreen />
    </SignedInPage>
  )
}
