import type { NextRequest } from "next/server"

import { BLOCK_COOKIE, blockedAnswer, saysItIsAPhone } from "@/lib/phoneBlock"

/** Runs before every page and call, so a phone never gets a glimpse of the real one. */
export function proxy(request: NextRequest) {
  const { name, value } = BLOCK_COOKIE
  if (
    saysItIsAPhone(request.headers) ||
    request.cookies.get(name)?.value === value
  ) {
    return blockedAnswer()
  }
}

export const config = {
  // Everything except the pictures of our emails, which people do read on their
  // phones, and files that show nothing on their own.
  matcher: "/((?!email/|files/|_next/static/|favicon\\.ico$|icon\\.svg$).*)",
}
