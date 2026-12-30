import { cn } from "@/lib/utils"

/** Two or more choices beside each other, with one of them chosen. */
export const segments = "flex h-(--tile-size) shrink-0 rounded-xl p-1"

/** One of them. Chosen by aria-current for a page, aria-pressed for a button. */
export const segment = cn(
  "flex cursor-pointer items-center gap-1.5 rounded-lg px-3 text-muted-foreground outline-offset-1 outline-ring focus-visible:outline-2",
  "hover:text-ink aria-[current=page]:bg-(--chosen) aria-[current=page]:text-(--on-chosen) aria-pressed:bg-(--chosen) aria-pressed:text-(--on-chosen)"
)
