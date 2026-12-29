import { Geist } from "next/font/google"

/** The same as in app/fonts.ts, but preloaded: these pages do use it. */
export const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})
