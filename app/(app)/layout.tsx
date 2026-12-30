import { Frame } from "@/components/app/frame"
import { ErrorPage } from "@/components/errors/errorPage"
import { unavailable } from "@/components/errors/errorPages"
import { getMe } from "@/lib/session"

import { outfit } from "./font"

// The name in the header and the tiles beside the page depend on who is asking.
export const instant = false

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const me = await getMe()
  if (!me.ok) {
    // The page knows its own address, and sends them to sign in from there.
    if (me.error.status === 401) return children
    return <ErrorPage page={unavailable} />
  }

  return (
    <Frame me={me.data} className={outfit.variable}>
      {children}
    </Frame>
  )
}
