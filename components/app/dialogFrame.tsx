"use client"

import { Dialog } from "@base-ui/react/dialog"

import { cn } from "@/lib/utils"

import { useFrame } from "./frameContext"

/** The look of every dialog: in the middle on a computer, at the bottom on a phone. */
export function DialogFrame({
  onPressBeside,
  className,
  ...props
}: Dialog.Popup.Props & { onPressBeside?: () => void }) {
  const { popups } = useFrame()
  return (
    <Dialog.Portal container={popups}>
      <Dialog.Backdrop
        forceRender
        onClick={onPressBeside}
        className="fixed inset-0 z-40 bg-(--veil)"
      />
      <Dialog.Popup
        className={cn(
          "lit-dialog no-scrollbar fixed inset-0 z-40 m-auto h-fit max-h-[calc(100svh-24px)] w-105 max-w-[calc(100vw-24px)] overflow-y-auto rounded-[22px] border border-line-strong px-5.5 py-5 shadow-popup outline-none motion-safe:animate-come-up phone:mb-1.5 phone:w-auto phone:max-w-none phone:rounded-[26px] phone:px-4.5 phone:pt-5.5 phone:pb-4.5 phone:mx-1.5",
          className
        )}
        {...props}
      />
    </Dialog.Portal>
  )
}

export function DialogTitle(props: { children: React.ReactNode }) {
  return (
    <Dialog.Title
      className="text-lg/6.25 font-semibold tracking-[-0.025em] text-balance wrap-anywhere text-ink phone:text-xl/6.75"
      {...props}
    />
  )
}

export function DialogText(props: { children: React.ReactNode }) {
  return (
    <Dialog.Description
      className="mt-1.25 text-sm/5.25 text-pretty wrap-break-word phone:text-[15px]/5.5"
      {...props}
    />
  )
}
