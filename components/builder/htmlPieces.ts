/** What a piece of HTML is: "value" is also what stands in <style>. Nothing is said about plain text. */
export type PieceKind = "tag" | "value" | "comment"
export type Piece = { kind?: PieceKind; text: string }

const parts = /(<!--[\s\S]*?-->)|(<[!/]?[a-z](?:"[^"]*"|'[^']*'|[^"'>])*>)|[^<]+|</gi
const values = /("[^"]*"|'[^']*')|[^"']+|["']/g

/** HTML in lines, each in pieces for its colors. Put together they are the same again. */
export function linesOf(html: string): Piece[][] {
  const lines: Piece[][] = [[]]
  const add = (text: string, kind?: PieceKind) =>
    text.split("\n").forEach((part, at) => {
      if (at) lines.push([])
      if (!part) return
      const line = lines[lines.length - 1]
      const last = line.at(-1)
      if (last && last.kind === kind) last.text += part
      else line.push({ kind, text: part })
    })
  let isStyle = false
  for (const [all, comment, tag] of html.matchAll(parts)) {
    if (comment) add(all, "comment")
    else if (!tag) add(all, isStyle ? "value" : undefined)
    else {
      isStyle = /^<style\b/i.test(tag)
      for (const [part, value] of tag.matchAll(values))
        add(part, value ? "value" : "tag")
    }
  }
  return lines
}
