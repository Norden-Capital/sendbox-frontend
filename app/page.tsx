import { redirect } from "next/navigation"

import { ErrorPage } from "@/components/errors/errorPage"
import { unavailable } from "@/components/errors/errorPages"
import { requireMe } from "@/lib/session"

// Depends on who is asking, so there is nothing to show before that is known.
export const instant = false

/** Where somebody starts after signing in. */
export default async function Home() {
  const me = await requireMe("/")
  if (!me.ok) return <ErrorPage page={unavailable} />
  redirect(me.data.role === "OWNER" ? "/users" : "/account")
}
