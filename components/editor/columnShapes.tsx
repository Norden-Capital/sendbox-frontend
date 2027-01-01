import { Hint } from "@/components/app/hint"
import type { Container } from "@/lib/email/model"

import { editorCopy } from "./editorCopy"

const shapes = [[1], [1, 1], [1, 1, 1], [1, 1, 1, 1], [1, 2], [2, 1]]

/** Whether columns have these widths, or nearly */
const isLike = (containers: readonly Container[], shares: readonly number[]) => {
  const part = (all: readonly number[], at: number) =>
    all[at] / all.reduce((sum, each) => sum + each, 0)
  const own = containers.map(({ share = 1 }) => share)
  return (
    own.length === shares.length &&
    shares.every((_, at) => Math.abs(part(own, at) - part(shares, at)) < 0.02)
  )
}

/** Small drawings of columns */
export function ColumnShapes({
  containers,
  onChoose,
}: {
  /** Those that are there now. None for a section that is still to come. */
  containers?: readonly Container[]
  onChoose: (shares: readonly number[]) => void
}) {
  const { columns, shapes: names } = editorCopy
  return (
    <div
      role="group"
      aria-label={columns}
      className="set-cells set-shapes grid grid-cols-3 gap-2"
    >
      {shapes.map((shares, at) => {
        const on = !!containers && isLike(containers, shares)
        return (
          <Hint
            key={names[at]}
            text={names[at]}
            aria-label={names[at]}
            aria-pressed={containers ? on : undefined}
            onClick={() => !on && onChoose(shares)}
            className="set-cell group flex h-10.5 cursor-pointer gap-0.75 rounded-[11px] bg-well p-2 outline-offset-2 outline-ring focus-visible:outline-2 aria-pressed:chosen"
            render={<button type="button" />}
          >
            {shares.map((share, index) => (
              <span
                key={index}
                className="rounded-sm bg-muted-foreground opacity-75 group-hover:opacity-100 group-aria-pressed:bg-[#161515] group-aria-pressed:opacity-100"
                style={{ flex: share }}
              />
            ))}
          </Hint>
        )
      })}
    </div>
  )
}
