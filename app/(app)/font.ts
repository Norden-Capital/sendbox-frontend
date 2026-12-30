import { Outfit } from "next/font/google"

/** Only the signed-in pages use it, so only they load it. */
export const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
})
