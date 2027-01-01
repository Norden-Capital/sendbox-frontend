import { MobileIcon, MonitorIcon, TabletIcon } from "@/components/icons/iconsax"

/** In the order of their keys: 1, 2 and 3. */
export const devices = ["desktop", "tablet", "mobile"] as const
export type Device = (typeof devices)[number]

export const deviceIcons = {
  desktop: MonitorIcon,
  tablet: TabletIcon,
  mobile: MobileIcon,
}

/** How wide a page is there, in px. On a computer it takes all the room, and never less. */
const widths: Record<Device, number> = { desktop: 800, tablet: 768, mobile: 375 }

export const widthOn = (device: Device, room: number) =>
  device === "desktop" ? Math.max(room, widths.desktop) : widths[device]
