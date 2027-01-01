import { Logo } from "@/components/brand/logo"
import { NameField } from "@/components/editor/nameField"
import type { Work } from "@/lib/designs"

import { SaveBox } from "./saveBox"
import { TestBox } from "./testBox"
import type { SaveStep } from "./useSave"

/**
 * The bar at the top, without a ground of its own: only its parts take clicks. The logo
 * stands where it does on the other pages, and everything is on one line with it.
 */
export function BuilderHeader({
  work,
  onName,
  step,
  unsaved,
  asksFirst,
  closesTo,
  previewed,
  onPreview,
  onSave,
  onSaveAndClose,
  children,
}: {
  /** Without it, most of the buttons wait. */
  work: Work | undefined
  onName: (name: string) => void
  step: SaveStep
  unsaved: boolean
  /** Whether something would be lost by closing */
  asksFirst: boolean
  /** Where that leads */
  closesTo: string
  /** Whether the email is shown as it is received */
  previewed: boolean
  onPreview: (previewed: boolean) => void
  onSave: () => void
  onSaveAndClose: () => void
  /** In the middle of the window */
  children: React.ReactNode
}) {
  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-1 flex h-22 items-center px-(--edge)">
      {/* Up to the switch in the middle, and never further */}
      <div className="flex max-w-[calc(50%-129px)] min-w-0 items-center gap-4">
        <Logo />
        {work ? (
          <NameField
            name={work.name}
            onChange={onName}
            className="pointer-events-auto h-8 max-w-full shrink rounded-[9px] px-2 text-[14.5px]/5"
          />
        ) : (
          <span aria-hidden className="mx-2 h-4 w-24 rounded-md bg-hover" />
        )}
      </div>
      <div className="pointer-events-auto absolute left-1/2 -translate-x-1/2">
        {children}
      </div>
      <div className="pointer-events-auto ml-auto flex gap-2">
        <TestBox work={work} previewed={previewed} onPreview={onPreview} />
        <SaveBox
          work={work}
          step={step}
          unsaved={unsaved}
          asksFirst={asksFirst}
          closesTo={closesTo}
          onSave={onSave}
          onSaveAndClose={onSaveAndClose}
        />
      </div>
    </header>
  )
}
