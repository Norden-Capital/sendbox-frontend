"use client"

import { Menu } from "@base-ui/react/menu"

import { useFrame } from "@/components/app/frameContext"
import {
  CopyIcon,
  type Icon,
  ThreeDotsMoreIcon,
  TrashIcon,
} from "@/components/icons/iconsax"

import { cardButton } from "./emailCard"
import { emailsCopy } from "./emailsCopy"

const copy = emailsCopy.saved

/** The three dots of a saved email. */
export function EmailOptions({
  name,
  onCopy,
  onRemove,
}: {
  name: string
  onCopy: () => void
  onRemove: () => void
}) {
  const { popups } = useFrame()
  return (
    <Menu.Root>
      <Menu.Trigger
        aria-label={copy.options(name)}
        className={`w-8.5 ${cardButton} hover:bg-(--quiet-hover) data-popup-open:bg-(--quiet-hover)`}
      >
        <ThreeDotsMoreIcon className="size-5" />
      </Menu.Trigger>
      <Menu.Portal container={popups}>
        <Menu.Positioner align="end" sideOffset={6} className="z-30 outline-none">
          <Menu.Popup className="popup min-w-40 p-1 outline-none">
            <Option Icon={CopyIcon} onClick={onCopy}>
              {copy.copy}
            </Option>
            <Option Icon={TrashIcon} onClick={onRemove}>
              {copy.remove}
            </Option>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}

function Option({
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
