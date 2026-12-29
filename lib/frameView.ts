/** Which panels of the frame somebody has put away. Kept in this browser only. */
export type FrameView = { menuHidden: boolean; infoClosed: boolean }

export const FRAME_COOKIE = "sendbox-frame"
const YEAR = 60 * 60 * 24 * 365

export function readFrameView(cookie = ""): FrameView {
  return {
    menuHidden: cookie.includes("menu-hidden"),
    infoClosed: cookie.includes("info-closed"),
  }
}

export function saveFrameView({ menuHidden, infoClosed }: FrameView) {
  const value = [menuHidden && "menu-hidden", infoClosed && "info-closed"]
    .filter(Boolean)
    .join(".")
  document.cookie = `${FRAME_COOKIE}=${value}; Path=/; Max-Age=${YEAR}; SameSite=Lax`
}
