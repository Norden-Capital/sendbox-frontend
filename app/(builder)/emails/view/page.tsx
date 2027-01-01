import type { Metadata } from "next"

import { EmailAlone } from "@/components/emails/emailAlone"
import { emailsCopy } from "@/components/emails/emailsCopy"
import { emailAlone } from "@/components/emails/emailsPages"
import { requireMe } from "@/lib/session"

export const metadata: Metadata = { title: emailsCopy.preview.tabTitle }

export const instant = false

const first = (value: string | string[] | undefined) => [value].flat()[0]

/** One email alone, for a tab of its own. Which one is in the address. */
export default async function Page({ searchParams }: PageProps<"/emails/view">) {
  const query = await searchParams
  const which = { module: first(query.module), saved: first(query.email) }
  await requireMe(emailAlone(which))
  return <EmailAlone {...which} />
}
