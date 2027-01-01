"use client"

import { Tabs } from "@base-ui/react/tabs"

import { cn } from "@/lib/utils"

import { editorCopy } from "./editorCopy"
import { DocumentTextIcon, GridAddIcon, Setting4Icon, TopBottomGridIcon } from "./signs"

export type PanelTab = "elements" | "controls" | "page" | "preBuilt"

const { label, tabs: names } = editorCopy.panel

const tabs = [
  { value: "elements", Icon: GridAddIcon },
  { value: "controls", Icon: Setting4Icon },
  { value: "page", Icon: DocumentTextIcon },
  { value: "preBuilt", Icon: TopBottomGridIcon },
] as const

/** Everything beside the email: what can be put into it, and what can be changed. */
export function Panel({
  tab,
  onTab,
  className = "w-90 shrink-0 rounded-tl-[20px] shadow-[0_0_0_1px_var(--line)]",
  Scroller,
  children,
  ...props
}: {
  tab: PanelTab
  onTab: (tab: PanelTab) => void
  /** Its place and its edges */
  className?: string
  /** Scrolls what the tab shows. Without one, the browser does. */
  Scroller?: React.ComponentType<{ label: string; children: React.ReactNode }>
  /** What the tab shows */
  children: React.ReactNode
} & Omit<React.ComponentProps<"aside">, "children" | "className">) {
  return (
    <Tabs.Root
      value={tab}
      onValueChange={(next) => onTab(next as PanelTab)}
      render={<aside {...props} aria-label={label} />}
      className={cn("flex flex-col overflow-hidden bg-(--dialog)", className)}
    >
      <Tabs.List
        activateOnFocus
        className="set-tabs grid shrink-0 grid-cols-4 border-b border-part px-1.5 py-1.25"
      >
        {tabs.map(({ value, Icon }) => (
          <Tabs.Tab
            key={value}
            value={value}
            className="set-cell group flex h-13 cursor-pointer flex-col items-center justify-center gap-0.75 rounded-[14px] text-[12.5px]/4 -outline-offset-3 outline-ring hover:bg-hover focus-visible:outline-2 aria-selected:chosen"
          >
            <Icon className="size-5.25 text-icon group-aria-selected:text-current" />
            {names[value]}
          </Tabs.Tab>
        ))}
      </Tabs.List>
      <Tabs.Panel
        key={tab}
        value={tab}
        tabIndex={-1}
        className={cn(
          "min-h-0 flex-1 outline-none",
          !Scroller && "overflow-y-auto pb-5 [scrollbar-width:none]"
        )}
      >
        {Scroller ? (
          <Scroller label={names[tab]}>
            <div className="set-body pb-5">{children}</div>
          </Scroller>
        ) : (
          children
        )}
      </Tabs.Panel>
    </Tabs.Root>
  )
}
