/**
 * Finds pictures of emails that got lost, and asks for them again.
 *
 * Frames that show the same picture share it in the browser. When one of them goes
 * away while it still asks whether the picture is new, Chrome gives up the picture
 * for all of them: it turns white, and no event says so. So whenever a frame comes
 * or goes, we look at all the others.
 */

type Page = Pick<Document, "images">
type Watched = {
  getPage: () => Page | null | undefined
  /** A picture is back, so the email may be higher now. */
  onBack: () => void
}

/** After how many ms it is asked for again. At once, as it is often still there. */
const waits = [0, 1000, 3000, 9000]

const watched = new Set<Watched>()
/** How often a picture was asked for again. After the last time, we leave it. */
const tried = new WeakMap<
  HTMLImageElement,
  { src: string; times: number; waits: boolean }
>()
let planned = false

/** Looks after the pictures of a page, until the function that it gives is called. */
export function watchPictures(own: Watched) {
  watched.add(own)
  findLostPictures()
  return () => {
    watched.delete(own)
    findLostPictures()
  }
}

/** Once everything that is happening now is done */
export function findLostPictures() {
  if (planned) return
  planned = true
  setTimeout(() => {
    planned = false
    for (const { getPage, onBack } of watched) {
      for (const image of getPage()?.images ?? []) {
        if (isLost(image)) getBack(image, onBack)
      }
    }
  })
}

const isLost = ({ src, complete, naturalWidth }: HTMLImageElement) =>
  !!src && complete && !naturalWidth

function getBack(image: HTMLImageElement, onBack: () => void) {
  const { src } = image
  const before = tried.get(image)
  const state = before?.src === src ? before : { src, times: 0, waits: false }
  if (state.waits || state.times === waits.length) return
  tried.set(image, state)
  state.waits = true
  setTimeout(() => {
    state.waits = false
    // Somebody may have chosen another picture meanwhile.
    if (image.src !== src || !isLost(image)) return
    const settled = ({ type }: Event) => {
      image.removeEventListener("load", settled)
      image.removeEventListener("error", settled)
      if (type === "error") return findLostPictures()
      tried.delete(image)
      onBack()
    }
    image.addEventListener("load", settled)
    image.addEventListener("error", settled)
    image.setAttribute("src", image.getAttribute("src")!)
  }, waits[state.times++])
}
