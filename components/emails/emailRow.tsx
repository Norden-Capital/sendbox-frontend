"use client"

import { useEffect, useRef, useState } from "react"

import { ArrowLeft2Icon } from "@/components/icons/iconsax"
import { cn } from "@/lib/utils"

import { cardWidth } from "./emailCard"
import { emailsCopy } from "./emailsCopy"
import { cardInLine, stepOf } from "./useCardWidth"

const copy = emailsCopy.preBuilt

/**
 * Cards in one line that goes on to the right. It moves with a trackpad, with the
 * wheel while Shift is held, with the arrow keys from card to card, and with the
 * two buttons that appear over it. The wheel alone moves the page: over a row it
 * would otherwise get stuck.
 */
export function EmailRow({
  height,
  names,
  count,
  children,
}: {
  /** Of the colored part of the cards */
  height: number
  /** The id of the row's title */
  names: string
  count: number
  /** Gets 0 for the one card that Tab leads to, -1 for all others. */
  children: (tabIndex: (at: number) => 0 | -1) => React.ReactNode
}) {
  const row = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const card = useRef(cardWidth)
  const [current, setCurrent] = useState(0)
  const [more, setMore] = useState({ before: false, after: false })

  useEffect(() => {
    const element = list.current
    if (!element) return
    function look() {
      const { scrollLeft, scrollWidth, clientWidth } = element!
      const before = scrollLeft > 4
      const after = scrollLeft + clientWidth < scrollWidth - 4
      setMore((old) =>
        old.before === before && old.after === after ? old : { before, after }
      )
    }
    const observer = new ResizeObserver(() => {
      const room = element.clientWidth - parseFloat(getComputedStyle(element).paddingRight)
      // Nothing has a width on a page that isn't shown.
      if (room > 0) {
        card.current = cardInLine(room)
        row.current?.style.setProperty("--card", String(card.current))
      }
      look()
    })
    observer.observe(element)
    // A search leaves more or fewer cards.
    const changes = new MutationObserver(look)
    changes.observe(element, { childList: true })
    element.addEventListener("scroll", look, { passive: true })
    return () => {
      observer.disconnect()
      changes.disconnect()
      element.removeEventListener("scroll", look)
    }
  }, [])

  function onKeyDown(event: React.KeyboardEvent) {
    const cards = [...(list.current?.children ?? [])]
    const here = cards.findIndex((card) => card.contains(event.target as Node))
    const to = {
      ArrowLeft: here - 1,
      ArrowRight: here + 1,
      Home: 0,
      End: cards.length - 1,
    }[event.key]
    const { ctrlKey, metaKey, shiftKey, altKey } = event
    if (to === undefined || ctrlKey || metaKey || shiftKey || altKey) return
    event.preventDefault()
    cards[to]?.querySelector("a")?.focus({ preventScroll: true })
    cards[to]?.scrollIntoView({ block: "nearest", inline: "nearest" })
  }

  function move(direction: 1 | -1) {
    const element = list.current
    if (!element) return
    const step = stepOf(card.current)
    const cards = Math.max(Math.round(element.clientWidth / step) - 1, 1)
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches
    element.scrollBy({
      left: direction * cards * step,
      behavior: calm ? "auto" : "smooth",
    })
  }

  return (
    <div
      ref={row}
      className="group/row relative"
      style={{ "--card": cardWidth } as React.CSSProperties}
    >
      <ul
        ref={list}
        aria-labelledby={names}
        onKeyDown={onKeyDown}
        onFocus={(event) => {
          const cards = [...event.currentTarget.children]
          const at = cards.findIndex((card) => card.contains(event.target))
          if (at >= 0) setCurrent(at)
        }}
        className="flex scroll-pr-(--edge) gap-4.5 pr-(--edge) overflow-x-auto overscroll-x-contain [scrollbar-width:none] *:shrink-0"
      >
        {children((at) => (at === Math.min(current, count - 1) ? 0 : -1))}
      </ul>
      {more.before && (
        <Arrow
          name={copy.before}
          height={height}
          onClick={() => move(-1)}
          className="left-3"
        />
      )}
      {more.after && (
        <Arrow
          name={copy.more}
          height={height}
          onClick={() => move(1)}
          className="right-3 rotate-180"
        />
      )}
    </div>
  )
}

/** The keyboard goes from card to card instead. */
function Arrow({
  name,
  height,
  onClick,
  className,
}: {
  name: string
  /** As above. It stands in the middle of that. */
  height: number
  onClick: () => void
  className: string
}) {
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label={name}
      onClick={onClick}
      style={{ top: `calc(var(--card) * ${height / 2 / cardWidth} * 1px)` }}
      className={cn(
        "absolute z-2 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-(--popup) text-ink opacity-0 shadow-[0_4px_14px_rgb(0_0_0/0.35)] transition-opacity duration-150 group-hover/row:opacity-100 motion-reduce:transition-none",
        className
      )}
    >
      <ArrowLeft2Icon className="size-4.5" />
    </button>
  )
}
