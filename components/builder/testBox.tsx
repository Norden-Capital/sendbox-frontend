import { Hint } from "@/components/app/hint"
import type { Work } from "@/lib/designs"

import { builderCopy } from "./builderCopy"
import { EyeIcon, EyeOffIcon } from "./switchIcons"
import { TestWindow } from "./testWindow"

const { name } = builderCopy.preview

/** How people get the email: shown around it here, or really sent to somebody. */
export function TestBox({
  work,
  previewed,
  onPreview,
}: {
  work: Work | undefined
  /** Whether the email is shown as it is received: then the eye is open. */
  previewed: boolean
  onPreview: (previewed: boolean) => void
}) {
  const Icon = previewed ? EyeIcon : EyeOffIcon
  return (
    <div className="button-box">
      <Hint
        text={name}
        side="bottom"
        aria-label={name}
        aria-pressed={previewed}
        onClick={() => onPreview(!previewed)}
        className="box-button outlined w-11"
        render={<button type="button" disabled={!work} />}
      >
        <Icon />
      </Hint>
      <TestWindow work={work} />
    </div>
  )
}
