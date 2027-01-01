import { cn } from "@/lib/utils"

/** A badge that isn't a person's: to invite, an open invitation, or a few words. */
export function PlainBadge({
  className,
  children,
  ...props
}: React.ComponentProps<"li">) {
  return (
    <li className={cn("badge", className)} {...props}>
      <i className="badge-strap" />
      <div className="badge-card">
        <div className="badge-side badge-plain">{children}</div>
      </div>
    </li>
  )
}

/** The drawing or the icon, in all the room that the words leave */
export const picture = "grid min-h-0 flex-1 place-items-center"
/** Small words under the large ones */
export const said = "mt-1.25 shrink-0 text-[12.5px]/4.25 text-muted-foreground"
/** Names and addresses can be very long. */
export const twoLines = "line-clamp-2 shrink-0 wrap-anywhere"

/** For what may be cut off: then all of it shows as a hint. */
export function hintIfCut({ currentTarget: it }: React.PointerEvent<HTMLElement>) {
  const isCut = it.scrollHeight > it.clientHeight || it.scrollWidth > it.clientWidth
  it.title = isCut ? it.innerText : ""
}

/** The one button that a badge is about */
export const strongButton =
  "h-10 shrink-0 cursor-pointer rounded-xl bg-ink text-center text-[13.5px]/4.5 text-on-ink outline-offset-2 outline-ring not-aria-disabled:hover:opacity-85 focus-visible:outline-2 aria-disabled:cursor-progress aria-disabled:opacity-60"
export const quietButton =
  "h-8.5 cursor-pointer rounded-[10px] bg-(--quiet) inset-ring inset-ring-[color-mix(in_srgb,var(--quiet-edge),transparent_var(--dark))] text-center text-[13.5px]/4.5 text-ink outline-offset-2 outline-ring not-aria-disabled:hover:bg-(--quiet-hover) focus-visible:outline-2 aria-disabled:cursor-progress aria-disabled:opacity-60"

/** While people are on their way */
export function WaitingBadges({
  n,
  ref,
}: {
  n: number
  /** The first one */
  ref?: React.Ref<HTMLLIElement>
}) {
  return Array.from({ length: n }, (_, i) => (
    <PlainBadge key={i} ref={i ? undefined : ref} aria-hidden>
      <div className="badge-waiting flex flex-1 flex-col">
        <span className={picture}>
          <span className="size-26 rounded-full bg-(--tile-hover)" />
        </span>
        <span className="h-3 w-[62%] rounded-md bg-(--tile-hover)" />
        <span className="mt-2.5 h-3 w-[88%] rounded-md bg-(--tile-hover)" />
        <span className="mt-5.5 h-3 w-[74%] rounded-md bg-(--tile-hover)" />
      </div>
    </PlainBadge>
  ))
}
