"use client"

import { useRef, useState } from "react"

import { Hint } from "@/components/app/hint"
import { sayProblem } from "@/components/app/messages"
import { problemText } from "@/components/app/problems"
import { GalleryAddIcon, GalleryEditIcon, TrashIcon } from "@/components/icons/iconsaxLinear"
import type { ApiError, ApiResult } from "@/lib/apiResult"
import { changePart } from "@/lib/editor/change"
import { partAt, type Path } from "@/lib/editor/parts"
import { emailWidth, type ImageBlock, type VideoBlock } from "@/lib/email/model"
import { type Picture, pictureTypes, uploadPicture } from "@/lib/pictures"

import { editorCopy } from "../editorCopy"
import type { Editor } from "../useEditor"
import { iconButton } from "./rows"

const { did, picture: copy, video: videoCopy } = editorCopy

export function PictureField({
  editor,
  path,
  block,
}: {
  editor: Editor
  path: Path
  block: ImageBlock | VideoBlock
}) {
  const input = useRef<HTMLInputElement>(null)
  /** Of the picture that is shown: its address and its size */
  const [seen, setSeen] = useState<[src: string, size: string]>()
  const coming = editor.isWaiting(path)
  const choose = () => {
    if (!coming) input.current?.click()
  }
  return (
    <>
      {block.src ? (
        <div className="set-cells set-picture flex items-center gap-3 rounded-[14px] bg-well p-2 pr-1.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={block.src}
            alt=""
            onLoad={({ currentTarget: { naturalWidth, naturalHeight } }) =>
              setSeen([block.src, `${naturalWidth} × ${naturalHeight}`])
            }
            className="h-16 w-21 shrink-0 rounded-[9px] object-cover"
          />
          <div role="status" className="min-w-0 flex-1">
            <p className="truncate text-[13.5px]/4.75 text-ink">
              {coming ? copy.coming : nameOf(block.src)}
            </p>
            <p className="text-xs/4 text-muted-foreground">
              {seen?.[0] === block.src && seen[1]}
            </p>
          </div>
          <div className="set-buttons flex shrink-0">
            <Hint
              text={copy.other}
              aria-label={copy.other}
              aria-disabled={coming || undefined}
              onClick={choose}
              className={iconButton}
              render={<button type="button" />}
            >
              <GalleryEditIcon />
            </Hint>
            <Hint
              text={copy.remove}
              aria-label={copy.remove}
              onClick={() => {
                editor.stopWaiting(path)
                editor.change(did.pictureRemoved, (email) =>
                  changePart<ImageBlock | VideoBlock>(email, path, { src: "", alt: "" })
                )
              }}
              className={iconButton}
              render={<button type="button" />}
            >
              <TrashIcon />
            </Hint>
          </div>
        </div>
      ) : (
        <button
          type="button"
          aria-disabled={coming || undefined}
          onClick={choose}
          className="set-cells set-cell set-choose flex h-20 w-full cursor-pointer items-center justify-center gap-2.5 rounded-[14px] border-[1.5px] border-dashed border-(--well-line) text-[13.5px]/5 text-ink outline-offset-2 outline-ring hover:bg-hover focus-visible:outline-2 aria-disabled:cursor-progress"
        >
          <GalleryAddIcon className="size-5 text-icon" />
          <span role="status">{coming ? copy.coming : copy.choose}</span>
        </button>
      )}
      <input
        ref={input}
        type="file"
        accept={pictureTypes}
        hidden
        onChange={({ currentTarget }) => {
          const file = currentTarget.files?.[0]
          // The same file can be chosen again.
          currentTarget.value = ""
          if (file) void getPicture(editor, path, uploadPicture(file))
        }}
      />
    </>
  )
}

/** Uploaded ones get names from us that say nothing. */
const nameOf = (src: string) =>
  src.startsWith("/files/") ? copy.yours : decodeURI(src.split("/").pop() || copy.yours)

/** The block can be moved in the meantime, or be gone when the picture is here. */
export async function getPicture(
  editor: Pick<Editor, "wait" | "arrived">,
  path: Path,
  call: Promise<ApiResult<Picture>>
) {
  const key = editor.wait(path)
  const answer = await call
  if (!answer.ok) {
    editor.arrived(key, did.picture)
    return sayProblem(pictureProblem(answer.error))
  }
  const { url, width } = answer.data
  editor.arrived(key, did.picture, (email, at) => {
    const block = partAt(email, at) as ImageBlock | VideoBlock
    return changePart<ImageBlock | VideoBlock>(email, at, {
      src: url,
      // What the last one showed isn't true for this one.
      alt: block.type === "video" ? videoCopy.alt : "",
      width: widthFor(block.width, width),
    })
  })
}

/** Never larger than it is, or it would be blurred. A place that is smaller stays so. */
function widthFor(place: number | undefined, picture: number) {
  const width = Math.min(place ?? emailWidth, picture)
  return width < emailWidth ? width : place
}

function pictureProblem(error: ApiError) {
  const { problems } = copy
  return problems[error.errors?.file ?? error.code] ?? problemText(error)
}
