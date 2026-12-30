import { useCallback, useEffect, useRef, useState } from "react"

/** Frames are heavy. More at once would keep the page from answering. */
const atOnce = 4
/** With more than that, those far away are taken out again, to save memory. */
const most = 40
/** In px from the screen */
const near = 300
const far = 1200
/** After this a frame is shown as it is, for example without a slow picture. */
const longest = 6000

type Card = {
  element: HTMLElement
  frames: number
  start: () => void
  drop: () => void
}

const waiting = new Set<Card>()
const loading = new Set<Card>()
const loaded = new Set<Card>()
let planned = false

/** Cards report one by one, in any order. This waits until all of them have. */
function plan() {
  if (planned) return
  planned = true
  setTimeout(() => {
    planned = false
    next()
  })
}

const count = (cards: Set<Card>) =>
  [...cards].reduce((sum, { frames }) => sum + frames, 0)

/** Lets the next cards load, those on the screen first, from the top. */
function next() {
  while (count(loading) < atOnce && waiting.size) {
    const [card] = [...waiting]
      .sort(inPageOrder)
      .map((card) => [card, distance(card.element)] as const)
      .reduce((best, each) => (each[1] < best[1] ? each : best))
    waiting.delete(card)
    loading.add(card)
    card.start()
  }
  let tooMany = count(loaded) + count(loading) - most
  if (tooMany <= 0) return
  const farthest = [...loaded]
    .map((card) => [card, distance(card.element)] as const)
    .filter(([, away]) => away > far)
    .sort((one, other) => other[1] - one[1])
  for (const [card] of farthest) {
    if (tooMany <= 0) return
    tooMany -= card.frames
    loaded.delete(card)
    card.drop()
  }
}

function inPageOrder(one: Card, other: Card) {
  const place = one.element.compareDocumentPosition(other.element)
  return place & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
}

/** How far it is from the screen, down and sideways. 0 for everything on it. */
function distance(element: HTMLElement) {
  const { top, bottom, left, right } = element.getBoundingClientRect()
  return (
    Math.max(top - window.innerHeight, -bottom, 0) +
    Math.max(left - window.innerWidth, -right, 0)
  )
}

function leave(card: Card) {
  waiting.delete(card)
  loaded.delete(card)
  if (loading.delete(card)) plan()
}

/**
 * Tells a card when to load its frames: once it is near the screen and has its
 * turn. The card calls `arrived` for each one that is there. Far away from the
 * screen, it may have to wait for its turn again.
 */
export function useFrameTurn<Type extends HTMLElement>(frames: number) {
  const ref = useRef<Type>(null)
  const [stage, setStage] = useState<"waiting" | "loading" | "loaded">("waiting")
  const done = useRef(false)
  const there = useRef(0)
  const card = useRef<Card>(null)

  const finish = useCallback(() => {
    if (done.current) return
    done.current = true
    setStage("loaded")
    if (card.current) {
      loading.delete(card.current)
      loaded.add(card.current)
      plan()
    }
  }, [])

  const arrived = useCallback(() => {
    if (++there.current >= frames) finish()
  }, [finish, frames])

  useEffect(() => {
    const element = ref.current
    if (!element) return
    let timer: ReturnType<typeof setTimeout>
    // The rows scroll by themselves, and only scrollMargin looks beyond their
    // edges. A browser without it loads a card once it can be seen.
    const options: IntersectionObserverInit & { scrollMargin: string } = {
      root: element.closest("main"),
      rootMargin: `${near}px`,
      scrollMargin: `${near}px`,
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.at(-1)?.isIntersecting) waiting.add(own)
      else waiting.delete(own)
      plan()
    }, options)
    const own: Card = {
      element,
      frames,
      start() {
        observer.disconnect()
        there.current = 0
        setStage("loading")
        timer = setTimeout(finish, longest)
      },
      drop() {
        clearTimeout(timer)
        done.current = false
        setStage("waiting")
        observer.observe(element)
      },
    }
    card.current = own
    if (done.current) loaded.add(own)
    else observer.observe(element)
    return () => {
      observer.disconnect()
      clearTimeout(timer)
      leave(own)
    }
  }, [finish, frames])

  return { ref, stage, arrived }
}
