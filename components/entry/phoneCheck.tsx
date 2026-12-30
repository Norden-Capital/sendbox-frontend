import { BLOCK_COOKIE } from "@/lib/phoneBlock"

/**
 * Finds the phones that ask for the desktop site and so look like a computer to
 * the server: touched with a finger, and small on their shorter side. A narrow
 * window doesn't count, because this measures the whole screen, and neither does
 * a laptop that also has a touch screen, because its main pointer is a mouse.
 *
 * It stops the page before anything of it is shown or started, then loads the
 * same address again with a cookie, which proxy.ts answers. The cookie only
 * lives for some seconds, so a wrong guess can't lock anyone out for good.
 */
export function PhoneCheck() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
}

const cookie = `${BLOCK_COOKIE.name}=${BLOCK_COOKIE.value}`

// Without cookies the page stays empty: nobody can sign in without them anyway.
const SCRIPT = `if(Math.min(screen.width,screen.height)<600&&matchMedia("(pointer:coarse)").matches){document.documentElement.style.display="none";stop();document.cookie="${cookie};path=/;max-age=10;samesite=lax";if(document.cookie.includes("${cookie}"))location.reload()}`
