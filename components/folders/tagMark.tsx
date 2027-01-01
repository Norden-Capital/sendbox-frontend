import type { Tag, TagColor } from "@/lib/folders"
import { cn } from "@/lib/utils"

/** Strong enough for a dot on light and on dark. The words beside it are never colored. */
export const tagTones: Record<TagColor, string> = {
  red: "#e0564f",
  orange: "#e58a3c",
  yellow: "#d9b02c",
  green: "#4fa965",
  blue: "#4f8ae0",
  purple: "#9170dc",
  pink: "#dc6ba6",
  gray: "#8f8c8c",
}

/** The word of a tag on a breath of its color. */
export function TagMark({
  tag: { name, color },
  className,
}: {
  tag: Pick<Tag, "name" | "color">
  className?: string
}) {
  return (
    <span
      className={cn(
        "tagMark inline-flex h-4.5 min-w-0 items-center gap-1.25 rounded-full bg-[color-mix(in_srgb,var(--tone)_20%,transparent)] pr-1.75 pl-1.5 text-[11.5px]/4.5 text-ink",
        className
      )}
      style={{ "--tone": tagTones[color] } as React.CSSProperties}
    >
      <span aria-hidden className="size-1.75 shrink-0 rounded-full bg-(--tone)" />
      <span className="truncate">{name}</span>
    </span>
  )
}
