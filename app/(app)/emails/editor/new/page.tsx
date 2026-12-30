import type { Metadata } from "next"

import { SignedInPage } from "@/components/app/signedInPage"
import { EditorScreen } from "@/components/editor/editorScreen"
import { emailsCopy } from "@/components/emails/emailsCopy"
import { emailsPages } from "@/components/emails/emailsPages"

export const metadata: Metadata = { title: emailsCopy.editor }

/** Starts empty: see editorScreen.tsx. */
export default function Page({ searchParams }: PageProps<"/emails/editor/new">) {
  return (
    <SignedInPage path={emailsPages.newEmail} searchParams={searchParams}>
      <EditorScreen />
    </SignedInPage>
  )
}
