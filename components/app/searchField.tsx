import { SearchNormalIcon } from "@/components/icons/iconsax"
import { cn } from "@/lib/utils"

/** The search in the header. */
export function SearchField({
  label,
  className,
  ...input
}: { label: string } & React.ComponentProps<"input">) {
  return (
    <span className={cn("relative min-w-0", className)}>
      <SearchNormalIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4.25 -translate-y-1/2 text-muted-foreground" />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        autoComplete="off"
        spellCheck={false}
        className="tile h-(--tile-size) w-full pr-4 pl-10.25 text-ink outline-ring placeholder:text-muted-foreground hover:tile-lit focus-visible:outline-2 [&::-webkit-search-cancel-button]:hidden"
        {...input}
      />
    </span>
  )
}
