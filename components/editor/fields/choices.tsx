"use client"

import { Select } from "@base-ui/react/select"

import { useFrame } from "@/components/app/frameContext"
import { Hint } from "@/components/app/hint"
import type { Icon } from "@/components/icons/iconsax"
import { MobileIcon, MonitorIcon, TickCircleIcon } from "@/components/icons/iconsaxLinear"
import type { Block } from "@/lib/email/model"
import { cn } from "@/lib/utils"

import { editorCopy } from "../editorCopy"
import { field, Row, Wedge } from "./rows"

export type Option<Value> = { value: Value; name: string; Icon?: Icon }

/** Two to seven things beside each other, as words or icons */
export function Choice<Value>({
  label,
  options,
  value,
  onChange,
  wide,
}: {
  label: string
  options: readonly Option<Value>[]
  /** None of them is chosen if it is something else. */
  value: Value | undefined
  onChange: (value: Value) => void
  /** Over the whole width */
  wide?: boolean
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "set-choice min-h-9.5 gap-0.5 rounded-xl bg-well p-0.75",
        wide ? "grid auto-cols-fr grid-flow-col" : "inline-flex"
      )}
    >
      {options.map(({ value: own, name, Icon }) => {
        const props = {
          type: "button",
          "aria-pressed": own === value,
          onClick: () => own !== value && onChange(own),
          className: cn(
            "set-cell flex h-8 min-w-9.5 cursor-pointer items-center justify-center rounded-[9px] text-[13.5px]/5 whitespace-nowrap text-muted-foreground outline-offset-1 outline-ring hover:text-ink focus-visible:outline-2",
            "aria-pressed:bg-(--chosen) aria-pressed:text-(--on-chosen) aria-pressed:shadow-[0_1px_5px_var(--chosen-shadow)]",
            Icon ? "text-icon [&_svg]:size-4.25" : wide ? "min-w-0" : "px-2.75"
          ),
        } as const
        return Icon ? (
          <Hint key={name} text={name} render={<button {...props} />} aria-label={name}>
            <Icon />
          </Hint>
        ) : (
          <button key={name} {...props}>
            {name}
          </button>
        )
      })}
    </div>
  )
}

/** One of a list that opens */
export function Chooser<Value>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: readonly Option<Value>[]
  value: Value
  onChange: (value: Value) => void
}) {
  const { popups } = useFrame()
  return (
    <Select.Root
      items={options.map(({ value, name }) => ({ value, label: name }))}
      value={value}
      onValueChange={(next) => onChange(next as Value)}
    >
      <Select.Trigger
        aria-label={label}
        className={cn(
          field,
          "set-cell w-42 cursor-pointer justify-between pr-2.5 shadow-none outline-offset-1 outline-ring hover:bg-(--quiet-hover) focus-visible:outline-2 data-popup-open:bg-(--quiet-hover)"
        )}
      >
        <Select.Value />
        <Wedge />
      </Select.Trigger>
      <Select.Portal container={popups}>
        <Select.Positioner sideOffset={6} alignItemWithTrigger={false} className="z-50">
          <Select.Popup className="flyout min-w-(--anchor-width) p-1.25">
            {options.map(({ value: own, name }) => (
              <Select.Item
                key={name}
                value={own}
                className="flex h-9 cursor-pointer items-center justify-between rounded-[9px] px-2.5 text-[13.5px]/5 outline-none data-highlighted:bg-hover data-highlighted:text-ink data-selected:text-ink"
              >
                <Select.ItemText>{name}</Select.ItemText>
                <Select.ItemIndicator>
                  <TickCircleIcon className="size-4 text-icon" />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  )
}

export function Switch({
  label,
  on,
  onChange,
}: {
  label: string
  on: boolean
  onChange: (on: boolean) => void
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={on}
      onClick={() => onChange(!on)}
      className={cn(
        "set-switch relative h-7 w-11.5 cursor-pointer rounded-full bg-well shadow-[inset_0_0_0_1.5px_var(--well-line)] outline-offset-2 outline-ring transition-colors duration-150 focus-visible:outline-2",
        "before:absolute before:top-1.5 before:left-1.5 before:size-4 before:rounded-full before:bg-muted-foreground before:transition-transform before:duration-150",
        "aria-checked:bg-ink aria-checked:shadow-none aria-checked:before:translate-x-4.5 aria-checked:before:scale-120 aria-checked:before:bg-on-ink motion-reduce:transition-none motion-reduce:before:transition-none"
      )}
    />
  )
}

const places = [
  { screen: "computer", Icon: MonitorIcon },
  { screen: "phone", Icon: MobileIcon },
] as const

/** Where a part can be seen. One of the two always stays on. */
export function ShowOn({
  value,
  onChange,
}: {
  value: Block["showOn"]
  onChange: (value: Block["showOn"]) => void
}) {
  const { label, last, ...names } = editorCopy.showOn
  return (
    <Row label={label}>
      <div role="group" aria-label={label} className="set-choice flex gap-1.5">
        {places.map(({ screen, Icon }) => {
          const other = screen === "computer" ? "phone" : "computer"
          return (
            <Hint
              key={screen}
              text={last}
              off={value !== screen}
              aria-pressed={value !== other}
              aria-disabled={value === screen || undefined}
              onClick={() => {
                if (value !== screen) onChange(value ? undefined : other)
              }}
              className="set-cell group flex h-9 cursor-pointer items-center gap-1.5 rounded-[11px] bg-well pr-2.75 pl-2.25 text-[13px]/5 text-muted-foreground outline-offset-2 outline-ring hover:text-ink focus-visible:outline-2 aria-disabled:cursor-default aria-pressed:chosen"
              render={<button type="button" />}
            >
              <Icon className="size-4.25 opacity-60 group-aria-pressed:opacity-100" />
              {names[screen]}
            </Hint>
          )
        })}
      </div>
    </Row>
  )
}
