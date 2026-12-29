"use client"

import { createContext, useContext } from "react"

import type { FrameView } from "@/lib/frameView"
import type { Me } from "@/lib/session"

export type Theme = Me["preferences"]["theme"]

type Frame = {
  me: Me
  setMe: React.Dispatch<React.SetStateAction<Me>>
  /** Shows a theme before it is saved. `undefined` goes back to the saved one. */
  tryTheme: (theme?: Theme) => void
  view: FrameView
  setView: (change: Partial<FrameView>) => void
  /**
   * On windows too narrow for a third column the info panel lies over the page:
   * beside it on a tablet, as a sheet on a phone. `false` while it is away.
   */
  over: false | "panel" | "sheet"
  /** Whether it can be seen right now, in either place. */
  isInfoOpen: () => boolean
  openInfo: () => void
  /** Only where it lies over the page. Says whether that is so here. */
  openOver: () => boolean
  closeOver: () => void
  /** Where dialogs, menus and messages are drawn, so that they get the theme too. */
  popups: HTMLElement | null
}

export const FrameContext = createContext<Frame | null>(null)

export function useFrame() {
  const frame = useContext(FrameContext)
  if (!frame) throw new Error("Only for pages inside the frame.")
  return frame
}
