"use client"

import { Dialog } from "@base-ui/react/dialog"
import Link from "next/link"
import {
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react"

import { useFrame } from "@/components/app/frameContext"
import { Hint } from "@/components/app/hint"
import { ArrowLeft2Icon, MobileIcon, MonitorIcon } from "@/components/icons/iconsax"
import type { Email } from "@/lib/email/model"
import { safeColor } from "@/lib/email/safe"
import { cn } from "@/lib/utils"

import { EmailFrame, type Screen, screens } from "./emailFrame"
import { emailsCopy } from "./emailsCopy"

const copy = emailsCopy.preview

/** Both screens and the space between them, in their full size */
const fullWidth = 1004
/** For the two arrows beside them */
const besides = 192

/** The size of what is inside --fit, a number: 1 unless the window is too narrow. */
const px = (size: number) => `calc(var(--fit) * ${size}px)`

/**
 * An email in its real size, on a computer and on a phone, over the whole window.
 * With `onTurn`, the arrows and the arrow keys lead to the one before and after.
 */
export function EmailPreview({
  id,
  name,
  kind,
  email,
  use,
  onTurn,
  onClose,
}: {
  /** Another one starts at its top again. */
  id: string
  name: string
  kind: string
  email: Email
  /** The strong button at the top right */
  use?: { name: string; href: string }
  onTurn?: (direction: 1 | -1) => void
  onClose: () => void
}) {
  const { popups } = useFrame()
  const first = useRef<HTMLDivElement>(null)
  const stage = useFit()

  function onKeyDown(event: React.KeyboardEvent) {
    const { key, ctrlKey, metaKey, shiftKey, altKey } = event
    if (ctrlKey || metaKey || shiftKey || altKey) return
    if (key !== "ArrowLeft" && key !== "ArrowRight") return
    event.preventDefault()
    onTurn?.(key === "ArrowLeft" ? -1 : 1)
  }

  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <Dialog.Portal container={popups}>
        <Dialog.Popup
          ref={stage}
          initialFocus={first}
          onKeyDown={onKeyDown}
          className="fixed inset-0 z-40 overflow-hidden bg-(--stage) outline-none"
        >
          <div className="absolute inset-x-(--edge) top-(--edge) z-2 flex h-(--tile-size) items-center gap-3.5">
            <Hint
              text={copy.back}
              side="bottom"
              aria-label={copy.back}
              render={<Dialog.Close />}
              className="tile tile-button"
            >
              <ArrowLeft2Icon />
            </Hint>
            <div aria-live="polite" className="min-w-0">
              <Dialog.Title className="truncate text-[15.5px]/5.25 text-ink">
                {name}
              </Dialog.Title>
              <Dialog.Description className="text-[13px]/4.5 text-muted-foreground">
                {kind}
              </Dialog.Description>
            </div>
            {use && (
              <Link
                href={use.href}
                className="ml-auto inline-flex h-(--tile-size) shrink-0 items-center rounded-[11px] bg-ink px-5.5 text-[15px]/5 text-on-ink outline-offset-2 outline-ring hover:opacity-85 focus-visible:outline-2"
              >
                {use.name}
              </Link>
            )}
          </div>
          <div
            className="absolute inset-x-0 top-24.5 bottom-0 flex justify-center"
            style={{ gap: px(60) }}
          >
            <OnScreen screen="computer" name={copy.computer} Icon={MonitorIcon}>
              <Scroller
                of={id}
                ref={first}
                name={copy.computer}
                className="rounded-t-2xl"
                style={{ width: px(600) }}
              >
                <LongFrame
                  key={id}
                  email={email}
                  name={name}
                  screen="computer"
                  width={600}
                  className="mb-6 rounded-b-2xl"
                />
              </Scroller>
            </OnScreen>
            <OnScreen screen="phone" name={copy.phone} Icon={MobileIcon}>
              <div
                className="flex min-h-0 flex-col bg-[#050506] shadow-[0_0_0_1.5px_#55565c,0_24px_60px_rgb(0_0_0/0.4)]"
                style={{
                  padding: px(10),
                  borderRadius: px(46),
                  height: px(722),
                }}
              >
                <Scroller
                  of={id}
                  name={copy.phone}
                  className="flex-1"
                  style={{
                    width: px(324),
                    borderRadius: px(37),
                    background: safeColor(email.background) ?? "#ffffff",
                  }}
                >
                  <LongFrame
                    key={id}
                    email={email}
                    name={name}
                    screen="phone"
                    width={324}
                  />
                </Scroller>
              </div>
            </OnScreen>
          </div>
          {onTurn && (
            <>
              <Turn name={copy.before} className="left-8" onClick={() => onTurn(-1)} />
              <Turn
                name={copy.next}
                className="right-8 [&_svg]:rotate-180"
                onClick={() => onTurn(1)}
              />
            </>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

/** Puts how much smaller everything has to be into --fit. */
function useFit() {
  const [element, setElement] = useState<HTMLElement | null>(null)
  useLayoutEffect(() => {
    if (!element) return
    const observer = new ResizeObserver(() => fit(element))
    fit(element)
    observer.observe(element)
    return () => observer.disconnect()
  }, [element])
  return setElement
}

function fit(element: HTMLElement) {
  const free = (element.clientWidth - besides) / fullWidth
  element.style.setProperty("--fit", String(Math.min(free, 1)))
}

function OnScreen({
  screen,
  name,
  Icon,
  children,
}: {
  screen: Screen
  name: string
  Icon: typeof MonitorIcon
  children: React.ReactNode
}) {
  return (
    <div className={cn("flex min-h-0 flex-col", screen === "phone" && "pb-6")}>
      <p className="flex h-8 shrink-0 items-start gap-1.75 text-[13.5px]/5 text-muted-foreground">
        <Icon className="mt-0.25 size-4.25" />
        {name}
      </p>
      {children}
    </div>
  )
}

/** Has no scrollbar, like a phone. The arrow keys move it once it has the keyboard. */
function Scroller({
  of,
  name,
  ref,
  className,
  ...props
}: {
  /** Another one starts at the top. */
  of: string
  name: string
} & React.ComponentPropsWithRef<"div">) {
  const own = useRef<HTMLDivElement>(null)
  useImperativeHandle(ref, () => own.current!)
  useLayoutEffect(() => {
    if (own.current) own.current.scrollTop = 0
  }, [of])
  return (
    <div
      {...props}
      ref={own}
      role="region"
      aria-label={name}
      tabIndex={0}
      className={cn(
        "min-h-0 overflow-y-auto overscroll-contain [scrollbar-width:none] outline-offset-3 outline-aim focus-visible:outline-2",
        className
      )}
    />
  )
}

/** The whole email, so high that nothing in it has to scroll. */
function LongFrame({
  email,
  name,
  screen,
  width,
  className,
}: {
  email: Email
  name: string
  screen: Screen
  /** In px of our page */
  width: number
  className?: string
}) {
  const { shown } = screens[screen]
  const [height, setHeight] = useState<number>()
  const [late, setLate] = useState(false)
  // Slow pictures: what is there already is better than nothing.
  useEffect(() => {
    const timer = setTimeout(() => setLate(true), 1500)
    return () => clearTimeout(timer)
  }, [])
  const high = height ?? 900
  return (
    <div
      className={cn(
        "relative overflow-hidden transition-opacity duration-150 motion-reduce:transition-none",
        !height && !late && "opacity-[0.01]",
        className
      )}
      style={{ height: px((high * width) / shown) }}
    >
      <EmailFrame
        email={email}
        title={name}
        screen={screen}
        scale={`calc(var(--fit) * ${width / shown})`}
        height={high}
        onHeight={setHeight}
      />
    </div>
  )
}

function Turn({
  name,
  className,
  onClick,
}: {
  name: string
  className: string
  onClick: () => void
}) {
  return (
    <Hint
      text={name}
      aria-label={name}
      onClick={onClick}
      render={<button type="button" />}
      className={cn(
        "absolute top-[calc(50%+28px)] grid size-12 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-hover text-ink outline-offset-2 outline-ring hover:bg-(--tile-hover) focus-visible:outline-2 [&_svg]:size-5",
        className
      )}
    >
      <ArrowLeft2Icon />
    </Hint>
  )
}
