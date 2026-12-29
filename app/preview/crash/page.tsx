import { previewOnly } from "@/lib/previewOnly"

// For review only: no need to open instantly.
export const instant = false

/** Fails on purpose, to see the real error page and its "Try again". */
export default function PreviewCrashPage() {
  previewOnly()
  throw new Error("Preview: this page fails on purpose.")
}
