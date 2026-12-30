"use client"

import { Dialog } from "@base-ui/react/dialog"

import { CloseIcon } from "@/components/icons/iconsax"
import { cn } from "@/lib/utils"

import { appCopy } from "./appCopy"
import { useFrame } from "./frameContext"

/**
 * A large window over the page: goes inside a Dialog.Root. Closes with its x,
 * with Escape, and with a click beside it. For a question, see dialog.tsx.
 */
export function WindowBox({
  title,
  initialFocus,
  className,
  titleClassName,
  children,
}: {
  title: string
  /** Where the keyboard starts, if not with the first link or button. */
  initialFocus?: React.RefObject<HTMLElement | null>
  className?: string
  titleClassName?: string
  children: React.ReactNode
}) {
  const { popups } = useFrame()
  return (
    <Dialog.Portal container={popups}>
      <Dialog.Backdrop className="fixed inset-0 z-40 bg-(--behind-dialog) backdrop-blur-md" />
      <Dialog.Popup
        initialFocus={initialFocus}
        className={cn(
          "popup fixed inset-0 z-40 m-auto h-fit max-h-[calc(100svh-24px)] max-w-[calc(100vw-48px)] overflow-y-auto outline-none",
          className
        )}
      >
        <Dialog.Title className={cn("text-ink", titleClassName)}>
          {title}
        </Dialog.Title>
        {children}
        {/* Last, so that the keyboard starts with what the window is about. */}
        <Dialog.Close
          aria-label={appCopy.close}
          className="absolute top-3 right-3 grid size-8 cursor-pointer place-items-center rounded-lg text-icon outline-ring hover:bg-hover hover:text-ink focus-visible:outline-2"
        >
          <CloseIcon className="size-5" />
        </Dialog.Close>
      </Dialog.Popup>
    </Dialog.Portal>
  )
}
