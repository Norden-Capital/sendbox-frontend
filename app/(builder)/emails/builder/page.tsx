import type { Metadata } from "next"

import { builderCopy } from "@/components/builder/builderCopy"
import { BuilderScreen } from "@/components/builder/builderScreen"
import { newEmail } from "@/components/emails/emailsPages"
import { requireMe } from "@/lib/session"

export const metadata: Metadata = { title: builderCopy.title }

export const instant = false

const first = (value: string | string[] | undefined) => [value].flat()[0]

/** A new email. What it begins with, and where it will be, is in the address. */
export default async function Page({ searchParams }: PageProps<"/emails/builder">) {
  const query = await searchParams
  const begins = { module: first(query.module), folder: first(query.folder) }
  await requireMe(newEmail(begins))
  return <BuilderScreen begins={begins} />
}
