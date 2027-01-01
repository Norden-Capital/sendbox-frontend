import { outfit } from "@/app/(app)/font"
import { Playground } from "@/components/builder/playground"
import { ErrorPage } from "@/components/errors/errorPage"
import { unavailable } from "@/components/errors/errorPages"
import { getMe } from "@/lib/session"

// Light or dark depends on who is asking.
export const instant = false

/**
 * Around the email builder, which has nothing of the other pages but the logo, and around
 * an email that is alone in its tab.
 */
export default async function BuilderLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const me = await getMe()
  if (!me.ok) {
    // The page knows its own address, and sends them to sign in from there.
    if (me.error.status === 401) return children
    return <ErrorPage page={unavailable} />
  }

  return (
    <Playground me={me.data} className={outfit.variable}>
      {children}
    </Playground>
  )
}
