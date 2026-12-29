import { RefreshCircleIcon } from "@/components/icons/iconsax"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { appCopy } from "./appCopy"
import { Drawing, type DrawingName } from "./drawing"

/** Where a list would be: nothing yet, nothing found, failed, or not allowed. */
export function Blank({
  drawing,
  title,
  text,
  small,
  children,
}: {
  drawing: DrawingName
  title: string
  text: string
  /** For a box or the info panel. */
  small?: boolean
  /** What to do about it. */
  children?: React.ReactNode
}) {
  return (
    <div
      role="status"
      className={cn(
        "grid min-h-0 flex-1 content-center justify-items-center text-center",
        small ? "px-2.5 py-2.5" : "px-5 pt-5 pb-15 phone:px-2.5 phone:pt-8.5"
      )}
    >
      <Drawing
        name={drawing}
        className={small ? "h-20.5 w-28" : "h-30 w-41"}
      />
      <h2
        className={cn(
          "font-semibold tracking-[-0.02em] wrap-anywhere text-ink",
          small ? "mt-1.5 text-[14.5px]/5" : "mt-3 text-[17px]/6"
        )}
      >
        {title}
      </h2>
      <p
        className={cn(
          "mt-0.75 max-w-87.5 text-balance text-muted-foreground",
          small ? "text-[12.5px]/4.5" : "text-sm/5.25"
        )}
      >
        {text}
      </p>
      {children && <div className="mt-4.5 flex gap-2">{children}</div>}
    </div>
  )
}

export function Failed({
  title,
  small,
  onRetry,
}: {
  title: string
  small?: boolean
  onRetry: () => void
}) {
  return (
    <Blank drawing="plug" title={title} text={appCopy.failedText} small={small}>
      <Button onClick={onRetry}>
        <RefreshCircleIcon />
        {appCopy.buttons.tryAgain}
      </Button>
    </Blank>
  )
}
