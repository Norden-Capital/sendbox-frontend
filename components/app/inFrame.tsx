"use client"

import { useContext } from "react"

import { FrameContext } from "./frameContext"

/** Without a frame there is nobody signed in, and so nothing to show. */
export function InFrame({ children }: { children: React.ReactNode }) {
  return useContext(FrameContext) && children
}
