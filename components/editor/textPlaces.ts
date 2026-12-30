/**
 * Places in a text as plain numbers, and back to places on the page. A line break
 * counts as one letter. The last break only makes an empty line visible, and
 * doesn't count.
 */

const filler = "data-filler"

type Leaf = Text | HTMLBRElement

function leaves(root: Node): Leaf[] {
  if (root.nodeType === Node.TEXT_NODE) return [root as Text]
  if (root instanceof HTMLBRElement) {
    return root.hasAttribute(filler) ? [] : [root]
  }
  return [...root.childNodes].flatMap(leaves)
}

const lengthOf = (leaf: Leaf) => (leaf instanceof Text ? leaf.length : 1)

export const readText = (root: Node) =>
  leaves(root)
    .map((leaf) => (leaf instanceof Text ? leaf.data : "\n"))
    .join("")

/** An empty text and an empty last line would have no height, and no caret. */
export function fillLastLine(root: HTMLElement) {
  const text = readText(root)
  if (text && !text.endsWith("\n")) return
  const last = document.createElement("br")
  last.setAttribute(filler, "")
  ;(root.firstElementChild ?? root).append(last)
}

/** How many letters are in front of a place. */
export function countTo(root: HTMLElement, node: Node, offset: number) {
  if (!root.contains(node)) return undefined
  const range = document.createRange()
  range.setStart(root, 0)
  range.setEnd(node, offset)
  return leaves(range.cloneContents()).reduce((sum, leaf) => sum + lengthOf(leaf), 0)
}

function placeOf(root: HTMLElement, count: number): [Node, number] {
  let at = 0
  for (const leaf of leaves(root)) {
    const length = lengthOf(leaf)
    if (leaf instanceof Text) {
      if (count <= at + length) return [leaf, count - at]
    } else if (count === at) return beside(leaf)
    at += length
  }
  const last = root.querySelector(`[${filler}]`)
  if (last) return beside(last)
  return [root, root.childNodes.length]
}

const beside = (node: Node): [Node, number] => [
  node.parentNode!,
  [...node.parentNode!.childNodes].indexOf(node as ChildNode),
]

export function selectText(root: HTMLElement, from: number, to: number) {
  const [start, end] = [placeOf(root, from), placeOf(root, to)]
  getSelection()?.setBaseAndExtent(...start, ...end)
}

/** Scrolls as far as it needs until the place where somebody writes can be seen. */
export function showCaret(scroller: HTMLElement) {
  const selection = getSelection()
  if (!selection?.isCollapsed || !selection.anchorNode) return
  const { anchorNode: node, anchorOffset } = selection
  // An empty line has no box of its own, only its break has one.
  const line = node.childNodes[anchorOffset]
  const at =
    selection.getRangeAt(0).getClientRects()[0] ??
    (line instanceof Element ? line : node.parentElement)?.getBoundingClientRect()
  if (!at) return
  const { top, bottom } = scroller.getBoundingClientRect()
  const over = at.top - caretRoom - top
  const under = at.bottom + caretRoom - bottom
  if (over < 0) scroller.scrollTop += over
  else if (under > 0) scroller.scrollTop += under
}

/** Stays free above and below it, also for the text bar. In px. */
const caretRoom = 60
