"use client"

import { Menu } from "@base-ui/react/menu"
import Link from "next/link"

import { type IconProps, MoreCircleIcon } from "@/components/icons/iconsax"
import { IconButton } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { appCopy } from "./appCopy"
import { useFrame } from "./frameContext"

/** Something that can be done with a row, in its menu and in the info panel. */
export type RowAction = {
  key: string
  icon: React.ComponentType<IconProps>
  text: string
  /** Opens a page instead of doing something. */
  href?: string
  onPick?: () => void
  danger?: boolean
  /** After a line, away from the others. */
  apart?: boolean
  busy?: boolean
}

export function RowMenu({ name, actions }: { name: string; actions: RowAction[] }) {
  const { popups } = useFrame()
  return (
    <Menu.Root>
      <Menu.Trigger render={<IconButton label={appCopy.actionsFor(name)} />}>
        <MoreCircleIcon />
      </Menu.Trigger>
      <Menu.Portal container={popups}>
        <Menu.Positioner align="end" sideOffset={6} className="z-50 outline-none">
          <Menu.Popup className="w-53 rounded-[14px] bg-popover p-1.25 shadow-popup outline-none">
            {actions.map(({ key, icon: Icon, text, href, onPick, danger, apart, busy }) => (
              <div key={key} className="contents">
                {apart && <Menu.Separator className="mx-2.25 my-1.25 h-px bg-border" />}
                <Menu.Item
                  disabled={busy}
                  onClick={onPick}
                  render={href ? <Link href={href} /> : undefined}
                  className={cn(
                    "flex h-8.25 cursor-pointer items-center gap-2.5 rounded-lg px-2.25 text-[13px] font-medium outline-none data-highlighted:bg-accent phone:h-11 phone:text-[15px]",
                    danger ? "text-red" : "data-highlighted:text-ink"
                  )}
                >
                  <Icon className="size-4.5" />
                  {text}
                </Menu.Item>
              </div>
            ))}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}
