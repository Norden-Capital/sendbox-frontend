"use client"

import { MoonIcon, SunIcon } from "@/components/icons/iconsax"

import { appCopy } from "./appCopy"
import { useFrame } from "./frameContext"
import { switchTheme, useTheme } from "./theme"
import { Tile } from "./tile"

/**
 * Says what a click does: a moon while it is light, a sun while it is dark.
 * Not on any page yet: its place is still to be decided.
 */
export function ThemeSwitch() {
  const { preferences } = useFrame().me
  const { dark } = useTheme(preferences.theme)
  return (
    <Tile
      name={dark ? appCopy.lightMode : appCopy.darkMode}
      Icon={MoonOrSun}
      side="bottom"
      className="text-ink"
      render={
        <button type="button" onClick={() => switchTheme(preferences)} />
      }
    />
  )
}

/** Both are there and the colors hide one: only the browser knows a computer's setting. */
function MoonOrSun() {
  return (
    <span className="grid *:col-start-1 *:row-start-1">
      <MoonIcon className="text-(--only-light)" />
      <SunIcon className="text-(--only-dark)" />
    </span>
  )
}
