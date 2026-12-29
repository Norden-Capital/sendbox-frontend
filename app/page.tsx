import { CenteredShell } from "@/components/auth/centeredShell"
import { ErrorPage } from "@/components/errors/errorPage"
import { unavailable } from "@/components/errors/errorPages"
import { SignedIn } from "@/components/home/signedIn"
import { requireMe } from "@/lib/session"

// Depends on who is asking, so there is nothing to show before that is known.
export const instant = false

export default async function Home() {
  const me = await requireMe("/")
  if (!me.ok) return <ErrorPage page={unavailable} />

  const { username, email } = me.data
  return (
    <CenteredShell>
      <SignedIn username={username} email={email} />
    </CenteredShell>
  )
}
