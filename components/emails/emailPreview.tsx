"use client"

import { Dialog } from "@base-ui/react/dialog"
import Link from "next/link"
import { useMemo, useRef, useState } from "react"

import { appCopy } from "@/components/app/appCopy"
import { dialogButton } from "@/components/app/dialog"
import { useFrame } from "@/components/app/frameContext"
import { Hint } from "@/components/app/hint"
import { DotPattern } from "@/components/builder/dotPattern"
import {
  ArrowLeft2Icon,
  CloseIcon,
  ExportArrowIcon,
  type Icon,
} from "@/components/icons/iconsax"
import { checkEmail, type Checks, type Spot } from "@/lib/email/checks"
import type { Email } from "@/lib/email/model"
import { cn } from "@/lib/utils"

import { emailsCopy } from "./emailsCopy"
import { type Found, PreviewBrowser } from "./previewBrowser"
import { PreviewChecks } from "./previewChecks"
import { type Device, deviceIcons, devices } from "./previewDevices"

const copy = emailsCopy.preview

type Preview = {
  id: string
  name: string
  /** Below the name */
  kind: string
  email: Email
  /** One of ours: all in it is an example until somebody uses it. */
  isReadyMade?: boolean
  /** Where it is alone, for another tab */
  alone: string
  /** The strong button */
  use: { name: string; href: string; Icon?: Icon }
  /** To the one before or after it. With the arrow keys too */
  onTurn?: (direction: 1 | -1) => void
}

/**
 * An email as people get it, in a large window over the page: on the left in a browser,
 * as wide as on a computer, a tablet or a phone, and on the right what to know about it.
 */
export function EmailPreview({
  onClose,
  ...preview
}: Preview & { onClose: () => void }) {
  const { popups } = useFrame()
  const view = useRef<HTMLDivElement>(null)
  const [device, setDevice] = useState<Device>("desktop")

  function onKeyDown(event: React.KeyboardEvent) {
    const { key, ctrlKey, metaKey, shiftKey, altKey } = event
    if (ctrlKey || metaKey || altKey) return
    const chosen = devices[Number(key) - 1]
    if (chosen) return setDevice(chosen)
    const isArrow = key === "ArrowLeft" || key === "ArrowRight"
    if (!isArrow || shiftKey || !preview.onTurn) return
    event.preventDefault()
    preview.onTurn(key === "ArrowLeft" ? -1 : 1)
  }

  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <Dialog.Portal container={popups}>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-(--behind-dialog) backdrop-blur-md" />
        <Dialog.Popup
          // The arrow keys, space and so on scroll the email at once.
          initialFocus={view}
          onKeyDown={onKeyDown}
          className="popup preview-stage fixed inset-4 z-40 m-auto flex max-h-300 max-w-450 overflow-hidden rounded-[20px] outline-none"
        >
          <Inside {...preview} device={device} onDevice={setDevice} view={view} />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

/** What is marked in the email */
type Shown = Found & { id: string; what: keyof Checks }

function Inside({
  id,
  name,
  kind,
  email,
  isReadyMade = false,
  alone,
  use,
  onTurn,
  device,
  onDevice,
  view,
}: Preview & {
  device: Device
  onDevice: (device: Device) => void
  view: React.RefObject<HTMLDivElement | null>
}) {
  const checks = useMemo(() => checkEmail(email, name, location.origin), [email, name])
  const [last, setShown] = useState<Shown>()
  const shown = last?.id === id && last.at < last.spots.length ? last : undefined

  /** All of a kind are marked. The same button goes from one to the next, and then off. */
  function show(what: keyof Checks, spots: Spot[]) {
    const at = shown?.what === what ? shown.at + 1 : 0
    setShown({ id, what, spots, at, wish: (last?.wish ?? 0) + 1 })
    const only = spots[at]?.showOn
    if (only === "phone" && device !== "mobile") onDevice("mobile")
    if (only === "computer" && device === "mobile") onDevice("desktop")
  }

  return (
    <>
      <div className="relative isolate min-w-0 flex-1 bg-(--stage)">
        <DotPattern x={8} />
        <PreviewBrowser
          id={id}
          name={name}
          email={email}
          device={device}
          found={shown}
          view={view}
        />
      </div>
      <div className="flex w-[clamp(300px,25.5%,372px)] shrink-0 flex-col border-l border-(--part)">
        <div className="px-5 pt-3.5 pb-5">
          <div className="-mr-1.5 flex justify-end gap-1">
            {onTurn && (
              <>
                <Small name={copy.before} onClick={() => onTurn(-1)}>
                  <ArrowLeft2Icon className="size-5.5!" />
                </Small>
                <Small name={copy.next} onClick={() => onTurn(1)}>
                  <ArrowLeft2Icon className="size-5.5! rotate-180" />
                </Small>
              </>
            )}
            <Small
              name={copy.newTab}
              render={<a href={alone} target="_blank" rel="noopener" />}
            >
              <ExportArrowIcon />
            </Small>
            <Small name={appCopy.close} render={<Dialog.Close />}>
              <CloseIcon />
            </Small>
          </div>
          <div aria-live="polite" className="mt-4">
            <Dialog.Title className="line-clamp-2 text-[19px]/6 wrap-break-word text-ink">
              {name}
            </Dialog.Title>
            <Dialog.Description className="mt-0.5 text-[13.5px]/5 text-muted-foreground">
              {kind}
            </Dialog.Description>
          </div>
          <div
            role="group"
            aria-label={copy.device}
            className="device-switch mt-5"
            style={{ "--at": devices.indexOf(device) } as React.CSSProperties}
          >
            {devices.map((each) => {
              const Icon = deviceIcons[each]
              return (
                <button
                  key={each}
                  type="button"
                  aria-pressed={each === device}
                  onClick={() => onDevice(each)}
                  className="relative flex h-8.5 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] text-[13.5px]/5 text-foreground outline-offset-1 outline-ring hover:text-ink focus-visible:outline-2 aria-pressed:text-ink"
                >
                  <Icon className="size-4.25" />
                  {copy.devices[each]}
                </button>
              )
            })}
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto border-y border-(--part) p-5">
          <PreviewChecks
            checks={checks}
            isReadyMade={isReadyMade}
            shown={shown}
            onShow={show}
          />
        </div>
        <div className="p-5 pb-4">
          <Link href={use.href} className={cn(dialogButton("strong"), "h-10.5 w-full")}>
            {use.Icon && <use.Icon />}
            {use.name}
          </Link>
          <p className="mt-3.5 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 text-[12.5px]/5 text-muted-foreground">
            <span className="flex gap-1">
              {devices.map((each, index) => (
                <kbd key={each} className="key">
                  {index + 1}
                </kbd>
              ))}
            </span>
            {copy.keys.device}
            <kbd className="key ml-1.5">{copy.keys.escape}</kbd>
            {copy.keys.closes}
          </p>
        </div>
      </div>
    </>
  )
}

/** A small button at the top of the panel */
function Small({
  name,
  render = <button type="button" />,
  ...props
}: {
  name: string
  render?: React.ReactElement
  onClick?: () => void
  children: React.ReactNode
}) {
  return (
    <Hint
      {...props}
      text={name}
      side="bottom"
      aria-label={name}
      render={render}
      className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-icon outline-ring hover:bg-hover hover:text-ink focus-visible:outline-2 [&_svg]:size-4.75"
    />
  )
}
