"use client"

import { Menu } from "@base-ui/react/menu"

import { useFrame } from "@/components/app/frameContext"
import { cardButton } from "@/components/emails/emailCard"
import { type Icon, ThreeDotsMoreIcon } from "@/components/icons/iconsax"

/** The three dots of a card, and what can be done with it. */
export function CardMenu({
  label,
  plain,
  children,
}: {
  label: string
  /** Without a ground of its own, where the card has one */
  plain?: boolean
  /** Lines: see CardMenuLine */
  children: React.ReactNode
}) {
  const { popups } = useFrame()
  return (
    <Menu.Root>
      <Menu.Trigger
        aria-label={label}
        className={`w-8.5 ${cardButton} ${plain ? "bg-transparent hover:bg-hover data-popup-open:bg-hover" : "hover:bg-(--quiet-hover) data-popup-open:bg-(--quiet-hover)"}`}
      >
        <ThreeDotsMoreIcon className="size-5" />
      </Menu.Trigger>
      <Menu.Portal container={popups}>
        <Menu.Positioner align="end" sideOffset={6} className="z-30 outline-none">
          <Menu.Popup className="popup min-w-40 p-1 outline-none">
            {children}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}

export function CardMenuLine({
  Icon,
  children,
  onClick,
}: {
  Icon: Icon
  children: string
  onClick: () => void
}) {
  return (
    <Menu.Item
      onClick={onClick}
      className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-foreground outline-none data-highlighted:bg-hover data-highlighted:text-ink"
    >
      <Icon className="size-4.5 text-icon" />
      {children}
    </Menu.Item>
  )
}
