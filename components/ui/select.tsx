"use client"

import { Select as SelectPrimitive } from "@base-ui/react/select"
import { cn } from "cn"

import { TickCircleIcon } from "@/components/icons/iconsax"

/*
 * shadcn's select in our look, with our icons. Of its parts only those that we use. The
 * trigger has no look of its own yet.
 */

const Select = SelectPrimitive.Root

function SelectValue({ className, ...props }: SelectPrimitive.Value.Props) {
  return (
    <SelectPrimitive.Value
      data-slot="select-value"
      className={cn("min-w-0 flex-1 truncate text-left", className)}
      {...props}
    />
  )
}

function SelectTrigger(props: SelectPrimitive.Trigger.Props) {
  return <SelectPrimitive.Trigger data-slot="select-trigger" {...props} />
}

/** Below the trigger or `anchor`, as wide as that, and never outside the window: then it scrolls. */
function SelectContent({
  className,
  children,
  sideOffset = 6,
  anchor,
  container,
  ...props
}: SelectPrimitive.Popup.Props &
  Pick<SelectPrimitive.Portal.Props, "container"> &
  Pick<SelectPrimitive.Positioner.Props, "anchor" | "sideOffset">) {
  return (
    <SelectPrimitive.Portal container={container}>
      <SelectPrimitive.Positioner
        anchor={anchor}
        sideOffset={sideOffset}
        alignItemWithTrigger={false}
        className="isolate z-50"
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          className={cn(
            "flyout max-h-(--available-height) w-(--anchor-width) overflow-x-hidden overflow-y-auto p-1.25",
            className
          )}
          {...props}
        >
          <SelectPrimitive.List>{children}</SelectPrimitive.List>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

function SelectItem({ className, children, ...props }: SelectPrimitive.Item.Props) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "flex h-9 cursor-pointer items-center gap-2 rounded-[9px] pr-2 pl-2.25 text-[13.5px]/5 outline-none select-none data-highlighted:bg-hover data-highlighted:text-ink data-selected:text-ink",
        className
      )}
      {...props}
    >
      <SelectPrimitive.ItemText className="flex min-w-0 flex-1 justify-between gap-2 whitespace-nowrap">
        {children}
      </SelectPrimitive.ItemText>
      <span className="size-4 shrink-0">
        <SelectPrimitive.ItemIndicator>
          <TickCircleIcon className="size-4 text-icon" />
        </SelectPrimitive.ItemIndicator>
      </span>
    </SelectPrimitive.Item>
  )
}

export { Select, SelectContent, SelectItem, SelectTrigger, SelectValue }
