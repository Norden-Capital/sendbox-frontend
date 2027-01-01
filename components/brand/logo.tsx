import { cn } from "@/lib/utils"

import { Mark } from "./wordmark"

/** The symbol and the name in the font of the signed-in pages, at one size everywhere. */
export function Logo({ className }: { className?: string }) {
  return (
    <p
      className={cn(
        "flex shrink-0 items-center gap-2 text-[19px]/none text-ink",
        className
      )}
    >
      <Mark className="h-7" />
      SENDBOX
    </p>
  )
}
