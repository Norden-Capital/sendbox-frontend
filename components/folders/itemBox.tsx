import { TickIcon } from "@/components/icons/iconsax"
import { cn } from "@/lib/utils"

import { foldersCopy } from "./foldersCopy"

/**
 * The small box that chooses a card. It is there while somebody points at the card,
 * has the keyboard on it, or has chosen it. Clicks are heard by useChosen.ts.
 */
export function ItemBox({
  name,
  chosen,
  onFolder = false,
  className,
}: {
  name: string
  chosen: boolean
  /** Folders have many colors, and one of them is the blue of the box. */
  onFolder?: boolean
  className?: string
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={chosen}
      aria-label={foldersCopy.choose(name)}
      data-box
      className={cn(
        "absolute z-1 grid cursor-pointer place-items-center rounded-lg opacity-0 outline-ring group-hover/card:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 aria-checked:opacity-100",
        className
      )}
    >
      <span
        className={cn(
          "grid size-5 place-items-center rounded-md",
          chosen
            ? cn("bg-pick text-white", onFolder && "ring-[1.5px] ring-white")
            : "bg-(--popup) inset-ring-[1.5px] inset-ring-(--well-line)"
        )}
      >
        {chosen && <TickIcon className="size-3.5" />}
      </span>
    </button>
  )
}
