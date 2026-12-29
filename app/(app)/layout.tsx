import { cookies } from "next/headers"

import { Frame } from "@/components/app/frame"
import { ErrorPage } from "@/components/errors/errorPage"
import { unavailable } from "@/components/errors/errorPages"
import { FRAME_COOKIE, readFrameView } from "@/lib/frameView"
import { getMe } from "@/lib/session"

import { geist } from "./font"

// The theme, the menu and the panels depend on who is asking.
export const instant = false

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const me = await getMe()
  if (!me.ok) {
    // The page knows its own address, and sends them to sign in from there.
    if (me.error.status === 401) return children
    return <ErrorPage page={unavailable} />
  }

  const view = readFrameView((await cookies()).get(FRAME_COOKIE)?.value)
  return (
    <Frame me={me.data} view={view} className={geist.variable}>
      {children}
    </Frame>
  )
}
