import { useCallback, useEffect, useRef } from "react"

/** So far beside a folder, the mouse still lights its edge. */
const near = 110

/**
 * Lets the folders of a list follow the mouse: the one under it opens and turns a
 * little, and its light goes on over the ones beside it. All of that is put straight
 * on the elements. With React, every move would draw all folders again.
 */
export function useFolderLife(still: boolean) {
  const list = useRef<HTMLUListElement>(null)
  const frame = useRef(0)
  const mouse = useRef({ x: 0, y: 0 })

  const open = useCallback((folder: Element | null | undefined) => {
    for (const each of list.current?.children ?? []) {
      each.toggleAttribute("data-open", each === folder)
    }
  }, [])
  const rest = useCallback(() => {
    cancelAnimationFrame(frame.current)
    frame.current = 0
    open(null)
    for (const each of list.current?.children ?? []) {
      each.removeAttribute("data-near")
    }
  }, [open])
  useEffect(() => {
    if (still) rest()
  }, [still, rest])
  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  function follow() {
    frame.current = 0
    const folders = [...(list.current?.children ?? [])]
    // First all that is read, then all that is written
    const places = folders.map((folder) => folder.getBoundingClientRect())
    folders.forEach((folder, i) => {
      const { left, top, width, height } = places[i]
      const x = mouse.current.x - left
      const y = mouse.current.y - top
      const isNear = x > -near && y > -near && x < width + near && y < height + near
      folder.toggleAttribute("data-near", isNear)
      if (!isNear) return
      for (const light of folder.querySelectorAll<HTMLElement>("[data-light]")) {
        light.style.setProperty("--x", `${Math.round(x)}px`)
        light.style.setProperty("--y", `${Math.round(y)}px`)
      }
      if (folder.hasAttribute("data-open")) {
        turn(folder, (x / width) * 2 - 1, (y / height) * 2 - 1)
      }
    })
  }

  return {
    list,
    life: {
      onPointerMove(event: React.PointerEvent) {
        if (still || event.pointerType !== "mouse") return
        mouse.current = { x: event.clientX, y: event.clientY }
        open((event.target as Element).closest(".folder"))
        frame.current ||= requestAnimationFrame(follow)
      },
      onPointerLeave: rest,
      onFocus({ target }: React.FocusEvent) {
        const folder = target.closest(".folder")
        if (!folder || !target.matches(":focus-visible")) return
        turn(folder, 0, 0)
        open(folder)
      },
      onBlur: ({ target }: React.FocusEvent) =>
        target.closest(".folder")?.removeAttribute("data-open"),
    },
  }
}

/** From -1 to 1: where the mouse is on it */
function turn(folder: Element, x: number, y: number) {
  const body = folder.querySelector<HTMLElement>(".folderBody")
  body?.style.setProperty("--tx", x.toFixed(2))
  body?.style.setProperty("--ty", y.toFixed(2))
}
