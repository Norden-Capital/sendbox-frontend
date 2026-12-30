"use client"

import { changePart, changeWidths, isEmpty, sectionOf } from "@/lib/editor/change"
import type { Box, Boxes } from "@/lib/editor/dropPlaces"
import { isSection, partAt, type Path, pathText } from "@/lib/editor/parts"
import type { Structure } from "@/lib/email/model"

import { editorCopy } from "./editorCopy"
import type { Editor } from "./useEditor"

/** The columns of the selected section, and a handle between each two of them */
export function ColumnWidths({ editor, boxes }: { editor: Editor; boxes: Boxes }) {
  const { email, selected } = editor
  if (!selected) return null
  const path = sectionOf(selected)
  const section = partAt(email, path)
  if (!section || !isSection(section)) return null
  return section.structures.map((structure, at) => {
    const row = [...path, at]
    const around = boxes.get(pathText(row))
    const columns = structure.containers.map((_, at) =>
      boxes.get(pathText([...row, at]))
    )
    if (columns.length < 2 || !around || !columns.every((each) => !!each)) return null
    // Below each other on a phone
    const beside = columns.every(({ top }) => top < columns[0].top + columns[0].height)
    const high = Math.max(...columns.map(({ height }) => height))
    return (
      <div key={at}>
        {selected.length === 1 &&
          columns.map(
            ({ left, top, width, height }, at) =>
              // An empty one has a line of its own.
              !isEmpty(structure.containers[at]) && (
                <div
                  key={at}
                  className="picked-column pointer-events-none absolute"
                  style={{ left, top, width, height: beside ? high : height }}
                />
              )
          )}
        {beside &&
          columns
            .slice(1)
            .map((after, index) => (
              <WidthHandle
                key={index}
                editor={editor}
                row={row}
                index={index}
                structure={structure}
                left={(columns[index].left + columns[index].width + after.left) / 2}
                top={columns[0].top + high / 2}
                around={around}
              />
            ))}
      </div>
    )
  })
}

function WidthHandle({
  editor,
  row,
  index,
  structure: { containers },
  left,
  top,
  around,
}: {
  editor: Editor
  row: Path
  /** Of the column on its left */
  index: number
  structure: Structure
  left: number
  top: number
  around: Box
}) {
  const { did, width } = editorCopy

  function drag(event: React.PointerEvent<HTMLElement>) {
    event.stopPropagation()
    if (event.button) return
    const handle = event.currentTarget
    const start = event.clientX
    const key = `width ${event.timeStamp}`
    handle.setPointerCapture(event.pointerId)
    const move = (event: PointerEvent) => {
      const by = ((event.clientX - start) / around.width) * 100
      // Always from where it began, so that nothing adds up on the way.
      editor.change(
        did.widths,
        (email) =>
          changeWidths(
            changePart<Structure>(email, row, { containers }),
            row,
            index,
            by
          ),
        { key }
      )
    }
    handle.addEventListener("pointermove", move)
    handle.addEventListener(
      "lostpointercapture",
      () => handle.removeEventListener("pointermove", move),
      { once: true }
    )
  }

  const share = ({ share = 1 }: Structure["containers"][number]) => share
  const all = containers.reduce((sum, each) => sum + share(each), 0)
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={width}
      aria-valuenow={Math.round((share(containers[index]) / all) * 100)}
      tabIndex={0}
      onPointerDown={drag}
      onKeyDown={(event) => {
        const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
        if (!by) return
        event.preventDefault()
        editor.change(did.widths, (email) => changeWidths(email, row, index, by), {
          key: `width ${pathText(row)} ${index}`,
          within: 1200,
        })
      }}
      className="absolute z-10 -mt-5 -ml-1.25 h-10 w-2.5 cursor-col-resize touch-none rounded-md bg-pick shadow-[0_0_0_2px_#fff,0_2px_8px_rgb(0_0_0/0.35)] outline-offset-3 outline-pick before:absolute before:-inset-x-1.5 before:inset-y-0 after:absolute after:inset-x-1 after:inset-y-2.75 after:rounded-[1px] after:bg-white focus-visible:outline-3"
      style={{ left, top }}
    />
  )
}
