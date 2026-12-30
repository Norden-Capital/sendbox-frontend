"use client"

import { Popover } from "@base-ui/react/popover"
import { useState } from "react"

import { NotificationIcon } from "@/components/icons/iconsax"

import { appCopy } from "./appCopy"
import { useFrame } from "./frameContext"
import { Tile } from "./tile"

const copy = appCopy.news

/** The bell. There is nothing to tell yet, so it never has a dot. */
export function NewsPanel() {
  const { popups } = useFrame()
  const [open, setOpen] = useState(false)
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Tile
        name={copy.label}
        Icon={NotificationIcon}
        side="bottom"
        hintOff={open}
        className="text-ink"
        render={<Popover.Trigger />}
      />
      <Popover.Portal container={popups}>
        <Popover.Positioner align="end" sideOffset={6} className="z-30">
          <Popover.Popup
            aria-label={copy.label}
            className="popup px-4 py-3 text-muted-foreground"
          >
            <Popover.Description>{copy.nothing}</Popover.Description>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
