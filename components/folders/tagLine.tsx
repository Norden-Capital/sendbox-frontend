"use client"

import { useLayoutEffect, useRef, useState } from "react"

import type { Tag } from "@/lib/folders"

import { foldersCopy } from "./foldersCopy"
import { TagMark } from "./tagMark"

/** In px: between two tags, and what "+4" needs */
const gap = 4
const moreRoom = 20

/** As many tags as fit on one line, and how many more there are. */
export function TagLine({ tags }: { tags: Tag[] }) {
  return <Line key={tags.map(({ id, name }) => id + name).join()} tags={tags} />
}

function Line({ tags }: { tags: Tag[] }) {
  const line = useRef<HTMLParagraphElement>(null)
  /** All of them, until they are measured */
  const [fitting, setFitting] = useState(tags.length)
  useLayoutEffect(() => {
    const element = line.current!
    const widths = [...element.querySelectorAll<HTMLElement>(".tagMark")].map(
      // Rounded up, as the letters may end between two pixels
      (mark) => Math.ceil(mark.getBoundingClientRect().width)
    )
    const observer = new ResizeObserver(() => {
      const room = element.clientWidth
      if (room) setFitting(fittingIn(room, widths))
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  const more = tags.slice(fitting)
  return (
    <p ref={line} className="folderTags flex items-center gap-1 overflow-hidden">
      <span className="sr-only">{foldersCopy.tags}: </span>
      {tags.slice(0, fitting).map((tag) => (
        <TagMark
          key={tag.id}
          tag={tag}
          // Alone, it gets shorter if it has to.
          className={fitting > 1 ? "shrink-0" : undefined}
        />
      ))}
      {more.length > 0 && (
        <span
          title={more.map(({ name }) => name).join(", ")}
          className="shrink-0 pl-0.5 text-[11.5px]/4.5"
        >
          +{more.length}
        </span>
      )}
    </p>
  )
}

/** One at least: if it is too long, its end is cut off. */
function fittingIn(room: number, widths: number[]) {
  let used = 0
  let count = 0
  for (const width of widths) {
    used += width + (count && gap)
    const rest = count + 1 < widths.length ? gap + moreRoom : 0
    if (used + rest > room) break
    count++
  }
  return Math.max(count, 1)
}
