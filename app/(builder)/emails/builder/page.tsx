import type { Metadata } from "next"

import { builderCopy } from "@/components/builder/builderCopy"
import { builderPage } from "@/components/builder/builderPages"
import { BuilderScreen } from "@/components/builder/builderScreen"
import type { Work } from "@/lib/designs"
import { bareboneWelcome } from "@/lib/email/modules/barebone"
import { column, row, space, stripe } from "@/lib/email/modules/kit"
import { requireMe } from "@/lib/session"

/** Without a color: here the page is seen, above and below the email. */
const edge = stripe([row([column([space(40)])], { padding: 0 })])

/** STAND-IN until the builder can begin an email: the ready-made "Welcome". */
const start: Work = {
  name: "Welcome",
  email: {
    ...bareboneWelcome,
    // A little darker than the cards in it
    background: "#e9ebef",
    stripes: [edge, ...bareboneWelcome.stripes, edge],
  },
}

export const metadata: Metadata = { title: builderCopy.title }

export const instant = false

/** The new builder, with a new email. Nothing leads here yet. */
export default async function Page() {
  await requireMe(builderPage())
  return <BuilderScreen start={start} />
}
