import { Hint } from "@/components/app/hint"
import { CopyIcon, Maximize2Icon, TrashIcon } from "@/components/icons/iconsaxLinear"
import { sectionOf } from "@/lib/editor/change"
import { levels, type Path } from "@/lib/editor/parts"
import { cn } from "@/lib/utils"

import { editorCopy as copy } from "./editorCopy"
import { iconButton } from "./fields/rows"
import { KeepButton } from "./keepButton"
import type { Editor } from "./useEditor"

/** What can be done with a part: in the panel, and in the bar on the email. */
export function PartButtons({
  editor,
  path,
  few = false,
  className,
}: {
  editor: Editor
  /** The selected part, or the section around an empty column */
  path: Path
  /** Only to copy and to remove it */
  few?: boolean
  className?: string
}) {
  const own = path.length === editor.selected?.length
  /** Everything here is about what is selected. */
  const onPart = (action: () => void) => () => {
    if (!own) editor.select(path)
    action()
  }
  const buttons = [
    ...(path.length > levels.section && !few
      ? [
          {
            name: copy.toSection,
            Icon: Maximize2Icon,
            run: () => editor.select(sectionOf(path)),
          },
        ]
      : []),
    ...(path.length === levels.column
      ? []
      : [{ name: copy.copy, Icon: CopyIcon, run: onPart(editor.copy) }]),
    { name: copy.remove, Icon: TrashIcon, run: onPart(editor.remove) },
  ]
  const all = buttons.map(({ name, Icon, run }) => (
    <Hint
      key={name}
      text={name}
      aria-label={name}
      onClick={run}
      className={cn(iconButton, className)}
      render={<button type="button" />}
    >
      <Icon />
    </Hint>
  ))
  return path.length === levels.section && !few ? (
    <>
      <KeepButton email={editor.email} at={path[0]} className={className} />
      {all}
    </>
  ) : (
    all
  )
}
