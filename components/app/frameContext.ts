"use client"

import { createContext, useContext } from "react"

import type { Me } from "@/lib/session"

type Frame = {
  me: Me
  /** Where menus, dialogs and messages are drawn, so that they get this look too. */
  popups: HTMLElement | null
}

export const FrameContext = createContext<Frame | null>(null)

export function useFrame() {
  const frame = useContext(FrameContext)
  if (!frame) throw new Error("Only for pages inside the frame.")
  return frame
}
