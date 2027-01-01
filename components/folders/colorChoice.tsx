"use client"

import { Menu } from "@base-ui/react/menu"

import { ColorSwatchIcon } from "@/components/icons/iconsax"
import { type TagColor, tagColors } from "@/lib/folders"

import { foldersCopy } from "./foldersCopy"
import { tagTones } from "./tagMark"

const { colors } = foldersCopy.tagging

/** In the menu of a folder: its normal look and the eight colors. One click is enough. */
export function ColorChoice({
  color,
  onPaint,
}: {
  color: TagColor | null
  onPaint: (color: TagColor | null) => void
}) {
  return (
    <Menu.RadioGroup value={color} onValueChange={onPaint}>
      <Menu.GroupLabel className="flex items-center gap-2 px-2.5 pt-2 pb-1">
        <ColorSwatchIcon className="size-4.5 text-icon" />
        {foldersCopy.color}
      </Menu.GroupLabel>
      <div className="grid w-max grid-cols-[repeat(5,28px)] gap-0.5 px-1.5 pb-1.5">
        {([null, ...tagColors] as const).map((each) => {
          const name = each ? colors[each] : foldersCopy.coloring.normal
          return (
            <Menu.RadioItem
              key={each}
              value={each}
              closeOnClick
              aria-label={name}
              title={name}
              className="grid size-7 cursor-pointer place-items-center rounded-full outline-none aria-checked:inset-ring-2 aria-checked:inset-ring-ink data-highlighted:bg-hover"
            >
              <span
                className={`size-4.5 rounded-full ${each ? "" : "noColor"}`}
                style={each ? { background: tagTones[each] } : undefined}
              />
            </Menu.RadioItem>
          )
        })}
      </div>
    </Menu.RadioGroup>
  )
}
