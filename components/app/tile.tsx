"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import type { Icon } from "@/components/icons/iconsax"
import { cn } from "@/lib/utils"

import type { AppPage } from "./appPages"
import { Hint } from "./hint"

type TileProps = {
  name: string
  Icon: Icon
  /** Where the name appears. */
  side?: "right" | "bottom"
  className?: string
}

/** A square with an icon. Its name is for screen readers, and appears as a tooltip. */
export function Tile({
  name,
  Icon,
  side = "right",
  hintOff,
  className,
  render,
}: TileProps & { hintOff?: boolean; render: React.ReactElement }) {
  return (
    <Hint
      text={name}
      side={side}
      off={hintOff}
      aria-label={name}
      render={render}
      className={cn("tile tile-button text-icon", className)}
    >
      <Icon />
    </Hint>
  )
}

/** Solid white while its page, or one under it, is open. */
export function PageTile({
  path,
  ...tile
}: TileProps & Pick<AppPage, "path">) {
  const here = usePathname()
  const inside = path !== "/" && here.startsWith(`${path}/`)
  return (
    <Tile
      {...tile}
      render={
        <Link
          href={path}
          aria-current={path === here ? "page" : inside || undefined}
        />
      }
    />
  )
}
