import { getMe } from "@/lib/session"

import { appCopy } from "./appCopy"
import { PageHeading } from "./pageHeading"

/**
 * Keeps a page from members, who have no link to it but can type its address.
 * Decided on the server: nothing of the page is sent to them.
 */
export async function OwnerOnly({ children }: { children: React.ReactNode }) {
  const me = await getMe()
  if (!me.ok) return null
  if (me.data.role === "OWNER") return children
  return (
    <>
      <title>{`${appCopy.denied} | SENDBOX`}</title>
      <PageHeading>{appCopy.denied}</PageHeading>
    </>
  )
}
