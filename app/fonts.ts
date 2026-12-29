/*
 * Not preloaded: the pages outside the app use the visitor's system font, and a
 * preload here would fetch Geist for them too. Text that uses it still loads it.
 */
import { Geist, Geist_Mono } from "next/font/google"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  preload: false,
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  preload: false,
})

export const fontVariables = `${geistSans.variable} ${geistMono.variable}`
