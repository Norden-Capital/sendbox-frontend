import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"

import { findLostPictures, watchPictures } from "@/lib/email/lostPictures"
import type { Email } from "@/lib/email/model"

import {
  canvasPage,
  isReady,
  measure,
  type Measures,
  picturesLoading,
  redraw,
  showAsSent,
} from "./canvasPage"

const none: Measures = { boxes: new Map(), words: new Map(), height: 0 }

const asText = ({ boxes, words, height }: Measures) =>
  JSON.stringify([height, ...boxes, ...words])

/** Keeps the frame like the email, and knows where each part is in it. */
export function useCanvas(
  email: Email,
  width: number,
  /** `sent`: as people get it, without what only helps to edit it */
  { sent = false }: { sent?: boolean } = {}
) {
  const frame = useRef<HTMLIFrameElement>(null)
  // The first page only. Afterwards, redraw() changes it.
  const [page] = useState(() => canvasPage(email))
  // It can be loaded before we listen, so this only says when to look again.
  const [loads, setLoads] = useState(0)
  const [measures, setMeasures] = useState(none)

  const getPage = useCallback(() => frame.current?.contentDocument ?? undefined, [])
  const measureAgain = useCallback(() => {
    const page = getPage()
    if (!page?.body) return
    const next = measure(page)
    setMeasures((old) => (asText(old) === asText(next) ? old : next))
  }, [getPage])

  useLayoutEffect(() => {
    const page = getPage()
    if (!page || !isReady(page)) return
    showAsSent(page, sent)
    redraw(page, email)
    // Sizes are only known once it is drawn, and this is before anybody sees it.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    measureAgain()
    // Pictures only get their height once they are there. Nobody tells us from
    // inside the frame in every browser, so we look.
    let looks = 0
    const timer = setInterval(() => {
      const waiting = picturesLoading(page)
      measureAgain()
      if (!waiting || ++looks > 100) clearInterval(timer)
    }, 150)
    return () => clearInterval(timer)
  }, [email, width, sent, loads, getPage, measureAgain])

  useEffect(
    () => watchPictures({ getPage, onBack: measureAgain }),
    [getPage, measureAgain]
  )

  return {
    ...measures,
    measureAgain,
    getPage,
    frameProps: {
      ref: frame,
      srcDoc: page,
      onLoad() {
        setLoads((count) => count + 1)
        findLostPictures()
      },
    },
  }
}

export type CanvasHandle = ReturnType<typeof useCanvas>
