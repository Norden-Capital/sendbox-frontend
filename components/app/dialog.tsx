"use client"

import { AlertDialog } from "@base-ui/react/alert-dialog"
import { useRef } from "react"

import { CloseIcon } from "@/components/icons/iconsax"
import { cn } from "@/lib/utils"

import { appCopy } from "./appCopy"
import { useFrame } from "./frameContext"

/**
 * The look of every question: goes inside an AlertDialog.Root. Its child is the
 * button that says yes. With `cancel` there is a way back, which has the keyboard
 * at the start, so that a slip never does anything. Without it, the child is the
 * only way on.
 */
export function DialogBox({
  title,
  text,
  cancel,
  busy,
  children,
}: {
  title: string
  text: string
  /** The words on the way back. The cross means the same. */
  cancel?: string
  /** While the answer is on its way, nobody can go back. */
  busy?: boolean
  children: React.ReactNode
}) {
  const { popups } = useFrame()
  const back = useRef<HTMLButtonElement>(null)
  const waits = busy || undefined
  return (
    <AlertDialog.Portal container={popups}>
      <AlertDialog.Backdrop className="fixed inset-0 z-40 bg-(--behind-dialog)" />
      <AlertDialog.Popup
        initialFocus={cancel ? back : undefined}
        className="popup fixed inset-0 z-40 m-auto h-fit w-100 max-w-[calc(100vw-24px)] rounded-[20px] bg-(--dialog) [--popup-line:transparent] px-9 pt-7 pb-5 text-center outline-none"
      >
        <AlertDialog.Title className="text-2xl/8.5">
          {title}
        </AlertDialog.Title>
        <AlertDialog.Description className="mt-4 text-[14.5px]/5 text-balance">
          {text}
        </AlertDialog.Description>
        <div className="mt-5 flex justify-center gap-5">
          {children}
          {cancel && (
            <AlertDialog.Close
              ref={back}
              aria-disabled={waits}
              className={dialogButton("quiet")}
            >
              {cancel}
            </AlertDialog.Close>
          )}
        </div>
        {cancel && (
          <AlertDialog.Close
            aria-label={appCopy.close}
            aria-disabled={waits}
            className="absolute top-2.5 right-3.75 grid size-8 cursor-pointer place-items-center rounded-lg text-muted-foreground outline-ring not-aria-disabled:hover:bg-hover focus-visible:outline-2 aria-disabled:cursor-progress aria-disabled:opacity-60"
          >
            <CloseIcon className="size-6" />
          </AlertDialog.Close>
        )}
      </AlertDialog.Popup>
    </AlertDialog.Portal>
  )
}

const tones = {
  /** What the dialog is about */
  strong:
    "border-(--strong-edge) bg-ink text-on-ink not-aria-disabled:hover:opacity-85 aria-disabled:opacity-60",
  /** The way back */
  quiet:
    "border-(--quiet-edge) bg-(--quiet) text-foreground not-aria-disabled:hover:bg-(--quiet-hover) aria-disabled:opacity-60",
  /** What the dialog is about, when it ends or deletes something */
  destructive:
    "border-(--destructive-edge) bg-destructive text-on-destructive hover:bg-destructive-hover aria-disabled:bg-destructive-hover",
}

/** With an icon in front of the words or without. */
export function dialogButton(tone: keyof typeof tones) {
  return cn(
    "inline-flex h-9.5 cursor-pointer items-center justify-center gap-2 rounded-[14px] border-2 px-3.75 text-[14.5px]/5 outline-offset-2 outline-ring focus-visible:outline-2 aria-disabled:cursor-progress [&_svg]:size-5 [&_svg]:shrink-0",
    tones[tone]
  )
}
