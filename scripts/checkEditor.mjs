/** Checks what the editor does to an email. Run it with: node scripts/checkEditor.mjs */
import assert from "node:assert/strict"
import { registerHooks } from "node:module"
import test from "node:test"

// Node wants the .ts that the rest of the project leaves out, and doesn't know @/.
registerHooks({
  resolve(name, context, next) {
    const ours = name.startsWith("@/")
    if ((!ours && !name.startsWith(".")) || name.endsWith(".mjs")) {
      return next(name, context)
    }
    const file = ours ? new URL(`../${name.slice(2)}`, import.meta.url).href : name
    try {
      return next(`${file}.ts`, context)
    } catch {
      return next(`${file}/index.ts`, context)
    }
  },
})

const parts = await import("../lib/editor/parts")
const change = await import("../lib/editor/change")
const words = await import("../lib/editor/words")
const { goTo, record, redo, replaceNow, startHistory, stateNow, undo } = await import("../lib/editor/history")
const { dropPlaceAt, keepInside, scaleBox } = await import("../lib/editor/dropPlaces")
const { layOf } = await import("../components/builder/room")
const tree = await import("../lib/editor/tree")
const { likeTheRest, kindLook } = await import("../lib/editor/likeTheRest")
const colors = await import("../lib/editor/colors")
const looks = await import("../lib/editor/looks")
const page = await import("../lib/editor/pageLook")
const section = await import("../lib/editor/section")
const { placeNameBar, placeTextBar } = await import("../lib/editor/barPlaces")
const { asAnyLink } = await import("../lib/editor/videoLink")
const { newBlock, newColumns, newSection } = await import("../lib/editor/newParts")
const { firstWords, sectionToKeep, sectionToShow } = await import("../lib/editor/keep")
const { startSaving } = await import("../lib/editor/saving")
const { designCalls, same } = await import("../lib/designs")
const { renderEmail } = await import("../lib/email/render")
const { readyMade, readyMadeAsEmail } = await import("../lib/email/modules/readyMade")

const text = (words) => ({ type: "text", text: words })
const container = (...blocks) => ({ type: "container", blocks })
const row = (...containers) => ({ type: "structure", containers })
const stripe = (...structures) => ({ type: "stripe", structures })
const email = (...stripes) => ({ version: 1, background: "#ffffff", stripes })

/** Two stripes. The first has a row of two columns and a row of one. */
const sample = () =>
  freeze(
    email(
      stripe(row(container(text("a"), text("b")), container(text("c"))), row(container(text("d")))),
      stripe(row(container(text("e"))))
    )
  )

/** So that a function that changes what it is given fails here. */
function freeze(value) {
  if (value && typeof value === "object") Object.values(Object.freeze(value)).forEach(freeze)
  return value
}

/** The texts as they are nested: "ab|c / d // e" */
const shape = ({ stripes }) =>
  stripes
    .map(({ structures }) =>
      structures
        .map(({ containers }) =>
          containers.map(({ blocks }) => blocks.map((each) => each.text ?? "?").join("")).join("|")
        )
        .join(" / ")
    )
    .join(" // ")

test("finds parts by their path, and paths by their part", () => {
  const all = sample()
  assert.equal(shape(all), "ab|c / d // e")
  assert.equal(parts.partAt(all, [0, 0, 0, 1]).text, "b")
  assert.equal(parts.partAt(all, [0, 5, 0]), undefined)
  assert.equal(parts.partAt(all, []), undefined)
  const found = all.stripes[1].structures[0].containers[0].blocks[0]
  assert.deepEqual(parts.pathOf(all, found), [1, 0, 0, 0])
  assert.deepEqual(parts.pathFrom(parts.pathText([1, 0, 2])), [1, 0, 2])
  assert.deepEqual(parts.pathFrom(""), [])
})

/** Empty columns in a section of their own */
const columns = (...shares) => newSection(newColumns(shares))

test("adds a block to a column, or into a section of its own", () => {
  const add = (part, to, root) => shape(change.addPart(sample(), part, to, root).email)
  assert.equal(add(text("x"), [0, 0, 0, 1]), "axb|c / d // e")
  assert.equal(add(text("x"), [2]), "ab|c / d // e // x")
  assert.equal(add(columns(1, 1), [0]), "| // ab|c / d // e")
  const nothing = "ab|c / d // e"
  assert.equal(add(columns(1), [0, 0, 0, 0]), nothing, "no section in a column")
  assert.equal(add(text("x"), [0, 1]), nothing, "people don't know rows")
  assert.equal(add(text("x"), [0, 0, 0, 9]), nothing, "no such place")
  assert.equal(add(text("x"), [1], [0]), nothing, "beside the only section")
  assert.equal(shape(change.addPart(email(), text("x"), [0]).email), "x")
})

test("what is added is a copy of its own", () => {
  const part = text("x")
  const once = change.addPart(sample(), part, [0, 0, 0, 0])
  assert.deepEqual(parts.partAt(once.email, once.path), part)
  assert.notEqual(parts.partAt(once.email, once.path), part)
  assert.deepEqual(change.addPart(sample(), part, [1]).path, [1, 0, 0, 0], "the text, not its section")
})

test("moves parts, and says where they are afterwards", () => {
  const move = (from, to, root) => {
    const before = sample()
    const { email, path } = change.movePart(before, from, to, root)
    return [shape(email), path, email === before]
  }
  assert.deepEqual(move([0, 0, 0, 0], [0, 0, 0, 2]), ["ba|c / d // e", [0, 0, 0, 1], false])
  assert.deepEqual(move([0, 0, 0, 1], [0, 0, 0, 0]), ["ba|c / d // e", [0, 0, 0, 0], false])
  assert.deepEqual(move([0, 0, 0, 0], [1, 0, 0, 1]), ["b|c / d // ea", [1, 0, 0, 1], false])
  // Where it already is
  for (const to of [[0, 0, 0, 0], [0, 0, 0, 1]]) {
    assert.deepEqual(move([0, 0, 0, 0], to), ["ab|c / d // e", [0, 0, 0, 0], true])
  }
  // Out of a column that stays empty, into a section of its own
  assert.deepEqual(move([0, 0, 1, 0], [0]), ["c // ab| / d // e", [0, 0, 0, 0], false])
  // An empty row goes when there are others
  assert.deepEqual(move([0, 1, 0, 0], [0, 0, 1, 0]), ["ab|dc // e", [0, 0, 1, 0], false])
  // The last block of a section takes the section away
  assert.deepEqual(move([1, 0, 0, 0], [0, 0, 1, 0]), ["ab|ec / d", [0, 0, 1, 0], false])
  assert.deepEqual(move([1], [0]), ["e // ab|c / d", [0], false])
  // Not into itself, and not out of the only section
  assert.deepEqual(move([0], [0, 0, 1, 0]), ["ab|c / d // e", [0], true])
  assert.deepEqual(move([0], [1], [0]), ["ab|c / d // e", [0], true])
  assert.deepEqual(move([0, 0, 0, 0], [0], [0]), ["ab|c / d // e", [0, 0, 0, 0], true])
})

test("the only block of a section moves with it, and nothing is lost", () => {
  const red = { ...newSection([container(text("a"))]), background: "#ff0000" }
  const { email: after, path } = change.movePart(freeze(email(red, columns(1))), [0, 0, 0, 0], [2])
  assert.deepEqual([after.stripes[1], path], [red, [1, 0, 0, 0]])
  // Several columns stay, as somebody has chosen them.
  const two = freeze(email(newSection([container(text("a")), container()]), columns(1)))
  assert.equal(shape(change.movePart(two, [0, 0, 0, 0], [1, 0, 0, 0]).email), "| // a")
  assert.equal(shape(change.movePart(two, [0, 0, 0, 0], [2]).email), "| //  // a")
})

test("one step up or down goes on into the next column and section", () => {
  const step = (path, by, root) => shape(change.stepPart(sample(), path, by, root).email)
  assert.equal(step([0, 0, 0, 0], 1), "ba|c / d // e")
  assert.equal(step([0, 0, 0, 1], 1), "a|bc / d // e")
  assert.equal(step([0, 0, 1, 0], -1), "abc| / d // e")
  assert.equal(step([1, 0, 0, 0], -1), "ab|c / de")
  assert.equal(step([1, 0, 0, 0], 1), "ab|c / d // e", "nothing below")
  assert.equal(step([1], -1), "e // ab|c / d")
  assert.equal(step([0], -1), "ab|c / d // e")
  assert.equal(step([0, 0, 0, 1], 1, [0]), "a|bc / d // e")
})

test("a click on a tool adds behind what is selected, or at the end", () => {
  const add = (part, selected, root, to = sample()) => {
    const place = change.placeFor(to, part, selected, root)
    return place && shape(change.addPart(to, part, place, root).email)
  }
  const x = text("x")
  assert.equal(add(x, [0, 0, 0, 0]), "axb|c / d // e")
  assert.equal(add(x, [0]), "ab|c / d // x // e")
  assert.equal(add(x), "ab|c / d // e // x")
  assert.equal(add(columns(1), [0, 0, 1, 0]), "ab|c / d //  // e")
  assert.equal(add(x, undefined, [], email()), "x")
  const two = email(newSection([container(text("a")), container()]))
  assert.equal(add(x, undefined, [], two), "a|x", "first what is still empty")
  assert.equal(add(x, [0], [], two), "a|x")
  assert.equal(add(x, [0, 0, 1], [], email(columns(1, 1))), "|x", "the empty column that was clicked")
  assert.equal(add(x, [0], [0]), "ab|c / dx // e")
  assert.equal(add(columns(1), [0], [0]), undefined, "nothing beside the only section")
})

test("copies and deletes", () => {
  const copied = change.copyPart(sample(), [0, 0, 0, 0])
  assert.equal(shape(copied.email), "aab|c / d // e")
  assert.deepEqual(copied.path, [0, 0, 0, 1])
  assert.notEqual(parts.partAt(copied.email, [0, 0, 0, 0]), parts.partAt(copied.email, [0, 0, 0, 1]))
  assert.equal(shape(change.copyPart(sample(), [1]).email), "ab|c / d // e // e")
  const remove = (path, root, from = sample()) => shape(change.removePart(from, path, root))
  assert.equal(remove([0, 0, 0, 0]), "b|c / d // e")
  assert.equal(remove([0, 0, 1, 0]), "ab| / d // e", "an empty column stays")
  assert.equal(remove([0, 1, 0, 0]), "ab|c // e", "an empty row goes when there are others")
  assert.equal(remove([1, 0, 0, 0]), "ab|c / d // ", "an empty section stays")
  assert.equal(remove([1]), "ab|c / d")
  assert.equal(remove([1], [1]), "ab|c / d // e", "but not the only one")
  const three = email(newSection([container(text("a")), container(), container(text("b"))]))
  assert.equal(remove([0, 0, 1], [], three), "a|b", "an empty column that was clicked")
  assert.equal(remove([0, 0, 0], [], three), "a||b", "but not a full one")
  assert.equal(remove([0, 0, 0], [], email(columns(1))), "")
})

test("other columns keep every block", () => {
  const four = freeze(email(newSection(["a", "b", "c", "d"].map((each) => container(text(each))))))
  const choose = (from, ...shares) => change.chooseColumns(from, [0, 0], shares)
  assert.equal(shape(choose(four, 1, 1, 1)), "a|b|cd")
  assert.equal(shape(choose(four, 1, 1)), "a|bcd")
  assert.equal(shape(choose(four, 1)), "abcd")
  assert.equal(shape(choose(choose(four, 1, 1), 1, 1, 1)), "a|bcd|")
  assert.equal(choose(four, 1, 1, 1, 1, 1), four, "at most four")
  const shares = (email) => email.stripes[0].structures[0].containers.map(({ share }) => share)
  assert.deepEqual(shares(choose(four, 1, 2)), [1, 2])
  assert.deepEqual(shares(choose(choose(four, 1, 2), 1, 1)), [undefined, undefined])
  // What was selected is found again.
  const follow = (path, ...to) => change.followPart(four, choose(four, ...to), path)
  assert.deepEqual(follow([0, 0, 2, 0], 1, 1), [0, 0, 1, 1])
  assert.deepEqual(follow([0], 1, 1), [0])
  const empty = freeze(email(newSection([container(), container(), container(text("a"))])))
  assert.deepEqual(change.followPart(empty, choose(empty, 1, 1), [0, 0, 1]), [0], "not empty any more")
  assert.deepEqual(change.followPart(empty, choose(empty, 1, 1), [0, 0, 0]), [0, 0, 0])
})

test("changes settings, and takes out what is undefined", () => {
  const before = sample()
  const after = change.changePart(before, [0, 0, 0, 1], { size: 20, align: "center" })
  assert.deepEqual(parts.partAt(after, [0, 0, 0, 1]), { ...text("b"), size: 20, align: "center" })
  assert.equal(after.stripes[1], before.stripes[1], "the rest stays the same object")
  const back = change.changePart(after, [0, 0, 0, 1], { size: undefined, align: undefined })
  assert.deepEqual(back, before)
  assert.equal(change.changeEmail(before, { background: "#000000" }).background, "#000000")
})

test("column widths are whole percent and never too narrow", () => {
  const shares = (email) => email.stripes[0].structures[0].containers.map(({ share }) => share)
  const three = freeze(email(columns(1, 1, 1)))
  assert.deepEqual(change.percentShares(newColumns([1, 1, 1])), [33, 34, 33])
  assert.deepEqual(shares(change.changeWidths(three, [0, 0], 0, 10)), [43, 24, 33])
  assert.deepEqual(shares(change.changeWidths(three, [0, 0], 0, 90)), [57, 10, 33])
  assert.deepEqual(shares(change.changeWidths(three, [0, 0], 1, -90)), [33, 10, 57])
  assert.equal(change.changeWidths(three, [0, 0], 2, 10), three)
})

test("undo and redo, with words and drags as one step", () => {
  const now = stateNow
  let history = startHistory("a", "Opened")
  history = record(history, "b", "B")
  history = record(history, "c", "C")
  assert.equal(now(undo(history)), "b")
  assert.equal(now(redo(undo(history))), "c")
  assert.equal(now(redo(record(undo(history), "d", "D"))), "d", "nothing to redo after a change")
  assert.equal(now(undo(undo(undo(undo(history))))), "a")
  const word = { key: "word 1", within: 1000 }
  let writing = record(startHistory("", "", 0), "h", "Text", word, 0)
  writing = record(writing, "hi", "Text", word, 500)
  assert.equal(now(undo(writing)), "")
  const pause = record(writing, "him", "Text", word, 2000)
  assert.equal(now(undo(pause)), "hi")
  const slide = { key: "s" }
  const slider = record(record(startHistory(0, "", 0), 1, "S", slide, 0), 2, "S", slide, 60_000)
  assert.equal(now(undo(slider)), 0)
  assert.equal(now(undo(record(undo(slider), 5, "S", slide, 60_001))), 0, "undo ends a step")
  assert.equal(now(undo(replaceNow(history, "x"))), "b")
})

test("every step has its name and time, and can be gone back to", () => {
  let history = startHistory("a", "Opened", 10)
  history = record(history, "b", "Added a button", undefined, 20)
  history = record(history, "c", "Changed the text", { key: "t" }, 30)
  history = record(history, "d", "Changed the text", { key: "t" }, 40)
  assert.deepEqual(
    history.steps.map(({ name, at }) => [name, at]),
    [["Opened", 10], ["Added a button", 20], ["Changed the text", 40]]
  )
  const first = goTo(history, 0)
  assert.equal(stateNow(first), "a")
  assert.equal(first.steps.length, 3, "the later ones are still there")
  assert.equal(stateNow(goTo(first, 2)), "d")
  assert.equal(stateNow(goTo(first, 99)), "d")
  for (let step = 0; step < 500; step++) history = record(history, String(step), "")
  assert.equal(history.steps.length, 201)
  assert.equal(stateNow(history), "499")
})

test("writing keeps the look, and doesn't make links longer", () => {
  const { replaceText } = words
  assert.equal(replaceText("ab", 1, 1, "x"), "axb")
  assert.equal(replaceText("abc", 1, 2, ""), "ac")
  assert.equal(replaceText("", 0, 0, "x"), "x")
  const bold = ["a", { text: "b", bold: true }, "c"]
  assert.deepEqual(replaceText(bold, 2, 2, "x"), ["a", { text: "bx", bold: true }, "c"])
  assert.deepEqual(replaceText(bold, 1, 1, "x"), ["ax", { text: "b", bold: true }, "c"])
  assert.equal(replaceText(bold, 1, 2, ""), "ac", "two plain parts become one")
  const link = ["a", { text: "bc", link: "https://x.org" }]
  assert.deepEqual(replaceText(link, 3, 3, "!"), [...link, "!"])
  assert.deepEqual(replaceText(link, 2, 2, "x"), ["a", { text: "bxc", link: "https://x.org" }])
  assert.equal(replaceText(link, 0, 3, ""), "")
})

test("formats between two places", () => {
  const { changeLook, clearLook, lookBetween, plainText, toggleLook } = words
  const some = toggleLook("hello", 1, 3, "bold")
  assert.deepEqual(some, ["h", { text: "el", bold: true }, "lo"])
  assert.equal(toggleLook(some, 1, 3, "bold"), "hello")
  assert.deepEqual(toggleLook(some, 0, 5, "bold"), [{ text: "hello", bold: true }], "mixed: on")
  assert.deepEqual(toggleLook("hello", 0, 5, "bold", true), [{ text: "hello", bold: false }])
  assert.deepEqual(lookBetween(some, 1, 3), { bold: true })
  assert.deepEqual(lookBetween(some, 0, 3), {})
  assert.deepEqual(lookBetween(some, 3, 3), { bold: true }, "what writing there looks like")
  const linked = changeLook(some, 0, 5, { link: "https://x.org" })
  assert.equal(plainText(linked), "hello")
  assert.deepEqual(clearLook(linked, 0, 5), [{ text: "hello", link: "https://x.org" }])
  assert.deepEqual(changeLook(linked, 0, 5, { link: undefined }), some)
})

test("only text comes in from other programs", () => {
  const { cleanText } = words
  assert.equal(cleanText("a\r\nb\rc\u000bd\u2028e"), "a\nb\nc\nd\ne")
  assert.equal(cleanText("a\tb\u0007"), "a b ")
  assert.equal(cleanText("é ü ç ñ 👩🏽‍💻 “x” – …"), "é ü ç ñ 👩🏽‍💻 “x” – …")
})

test("several spaces stay several", () => {
  const { keepSpaces } = words
  assert.equal(keepSpaces(" ", "a"), " ")
  assert.equal(keepSpaces(" ", "a "), "\u00a0")
  assert.equal(keepSpaces(" ", "a \u00a0"), " ")
  assert.equal(keepSpaces("a  b c"), "a \u00a0b c")
})

test("finds what an input method has written", () => {
  const { difference } = words
  assert.deepEqual(difference("ab", "axb"), { from: 1, to: 1, text: "x" })
  assert.deepEqual(difference("aa", "aaa"), { from: 2, to: 2, text: "a" })
  assert.deepEqual(difference("abc", "ac"), { from: 1, to: 2, text: "" })
  assert.deepEqual(difference("same", "same"), { from: 4, to: 4, text: "" })
})

/** The sample as it would be drawn: rows of 100 px, columns of 300 px. */
const boxes = new Map(
  Object.entries({
    "": [0, 0, 600, 300],
    0: [0, 0, 600, 200],
    "0.0": [0, 0, 600, 100],
    "0.0.0": [0, 0, 290, 100],
    "0.0.0.0": [0, 0, 290, 50],
    "0.0.0.1": [0, 50, 290, 50],
    "0.0.1": [310, 0, 290, 100],
    "0.0.1.0": [310, 0, 290, 100],
    "0.1": [0, 100, 600, 100],
    "0.1.0": [0, 100, 600, 100],
    "0.1.0.0": [0, 100, 600, 100],
    1: [0, 200, 600, 100],
    "1.0": [0, 200, 600, 100],
    "1.0.0": [0, 200, 600, 100],
    "1.0.0.0": [0, 200, 600, 100],
  }).map(([path, [left, top, width, height]]) => [path, { left, top, width, height }])
)

test("dropping lands where the line is", () => {
  const drop = (part, point, root) => dropPlaceAt(sample(), boxes, { part }, point, root)
  const x = text("x")
  assert.deepEqual(drop(x, [100, 40]).to, [0, 0, 0, 1])
  assert.deepEqual(drop(x, [100, 40]).mark, { left: 0, top: 48, width: 290, height: 4 })
  assert.deepEqual(drop(x, [100, 80]).to, [0, 0, 0, 2])
  assert.deepEqual(drop(x, [100, 97]).to, [0, 0, 0, 2], "rows are nothing special")
  assert.deepEqual(drop(x, [300, 195]).to, [1], "on the edge: a section of its own")
  assert.deepEqual(drop(x, [300, 195]).mark, { left: 0, top: 198, width: 600, height: 4 })
  assert.deepEqual(drop(x, [300, 205]).to, [1])
  assert.deepEqual(drop(x, [300, 2]).to, [0])
  assert.deepEqual(drop(x, [300, 900]).to, [2], "below the email")
  assert.deepEqual(drop(x, [900, 40]).to, [0, 0, 1, 0], "beside it: the nearest column")
  assert.deepEqual(drop(columns(1), [300, 290]).to, [2])
  assert.deepEqual(drop(columns(1), [300, 90]).to, [0])
  assert.equal(drop(columns(1), [300, 90], [0]), undefined, "nothing beside the only section")
  assert.deepEqual(drop(x, [300, 900], [0]).to, [0, 1, 0, 1])
})

test("dropping into what is empty", () => {
  const all = boxes.get("0.1")
  const one = new Map([["0", all], ["0.0", all], ["0.0.0", all]])
  const x = { part: text("x") }
  const place = dropPlaceAt(freeze(email(columns(1))), one, x, [300, 105])
  assert.deepEqual([place.to, place.area], [[0, 0, 0, 0], true])
  const nothing = dropPlaceAt(freeze(email()), new Map([["", all]]), x, [300, 105])
  assert.deepEqual([nothing.to, nothing.area], [[0], true])
})

test("whatever is dropped anywhere, the email stays sound", () => {
  const dragged = [text("x"), newSection([container(text("x"))])]
  const letters = (email) => [...shape(email).replace(/[^a-z]/g, "")].sort().join("")
  for (let x = -20; x < 640; x += 33) {
    for (let y = -20; y < 340; y += 7) {
      for (const part of dragged) {
        const place = dropPlaceAt(sample(), boxes, { part }, [x, y])
        const { email, path } = change.addPart(sample(), part, place.to)
        assert.equal(letters(email), "abcdex")
        assert.ok(parts.partAt(email, path))
      }
      for (const from of [[0], [1], [0, 0, 0, 0], [0, 0, 1, 0], [0, 1, 0, 0], [1, 0, 0, 0]]) {
        const part = parts.partAt(sample(), from)
        const { to } = dropPlaceAt(sample(), boxes, { part, from }, [x, y])
        const { email, path } = change.movePart(sample(), from, to)
        assert.equal(letters(email), "abcde")
        assert.deepEqual(parts.partAt(email, path), part)
      }
    }
  }
})

test("marks are the only difference to what is sent", () => {
  for (const each of readyMade) {
    const email = readyMadeAsEmail(each)
    const marked = renderEmail(email, { title: each.name, marks: true })
    assert.equal(marked.replace(/ data-part="[\d.]+"/g, ""), renderEmail(email, { title: each.name }))
    const seen = [...marked.matchAll(/ data-part="([\d.]+)"/g)].map(([, path]) => path)
    assert.equal(new Set(seen).size, seen.length)
    for (const path of seen) assert.ok(parts.partAt(email, parts.pathFrom(path)), path)
  }
  assert.ok(!renderEmail(sample()).includes("data-part"))
})

test("every tool makes a part that can be drawn", () => {
  for (const type of ["image", "text", "button", "spacer", "divider", "social", "menu", "html"]) {
    const html = renderEmail(change.addPart(email(), newBlock(type), [0]).email)
    assert.ok(!/undefined|NaN/.test(html), type)
  }
})

/** A pretend server. `answers` says what goes wrong, in order: "lost" arrives, "down" doesn't. */
function server(...answers) {
  const designs = []
  const calls = []
  const failed = (status, code) => ({ ok: false, error: { status, code } })
  const change = async (name, body, act) => {
    calls.push([name, body.name])
    await null
    const answer = answers.shift()
    if (answer === "down") return failed(0, "NO_CONNECTION")
    if (typeof answer === "number") return failed(answer, answer === 409 ? "DESIGN_CHANGED" : "X")
    const done = act()
    return answer === "lost" ? failed(504, "TIMED_OUT") : done
  }
  const api = {
    post: (_, body) =>
      change("post", body, () => {
        const found = designs.find(({ id }) => id === body.id)
        if (found && (found.revision > 1 || found.name !== body.name || !same(found.content, body.content))) {
          return { ok: false, error: { status: 400, code: "VALIDATION_FAILED", errors: { id: "TAKEN" } } }
        }
        if (!found) designs.push({ ...structuredClone(body), revision: 1 })
        return { ok: true, data: { ...(found ?? designs.at(-1)) } }
      }),
    put: (path, body) =>
      change("put", body, () => {
        const { revision, name, content } = body
        const design = designs.find(({ id }) => path.endsWith(id))
        const again = design.revision === revision + 1 && design.name === name && same(design.content, content)
        if (design.revision !== revision && !again) return failed(409, "DESIGN_CHANGED")
        if (!again) Object.assign(design, structuredClone({ name, content }), { revision: revision + 1 })
        return { ok: true, data: { revision: design.revision } }
      }),
  }
  return { api, designs, calls }
}

function saver({ api }, more = {}) {
  const seen = { states: [] }
  const saving = startSaving({
    calls: designCalls(api),
    keep: (unsaved) => (seen.kept = unsaved),
    tell: (state, { saved, problem }) => {
      if (seen.states.at(-1) !== state) seen.states.push(state)
      Object.assign(seen, { saved, problem })
    },
    ...more,
  })
  return { saving, seen }
}

const work = (name) => ({ name, email: email(stripe(row(container(text(name))))) })

test("saving: a new email gets its own id, and then it is changed", async () => {
  const pretend = server()
  const { saving, seen } = saver(pretend, { start: work("a") })
  await saving.save(work("b"))
  assert.deepEqual(pretend.calls, [["post", "b"]])
  const [{ id }] = pretend.designs
  assert.deepEqual(seen.saved, { id, revision: 1 })
  assert.equal(seen.kept, undefined)
  await saving.save(work("c"))
  assert.deepEqual(seen.saved, { id, revision: 2 })
  assert.deepEqual(seen.states, ["saving", "saved", "saving", "saved"])
})

test("saving: what is asked for meanwhile comes after it", async () => {
  const pretend = server()
  const { saving, seen } = saver(pretend)
  void saving.save(work("a"))
  void saving.save(work("b"))
  await saving.save(work("c"))
  assert.deepEqual(pretend.calls, [["post", "a"], ["put", "c"]])
  assert.equal(seen.states.at(-1), "saved")
  assert.equal(seen.kept, undefined)
})

test("saving: nothing for what is there already", async () => {
  const pretend = server()
  const start = work("a")
  const { saving, seen } = saver(pretend, { start, saved: { id: "d9", revision: 3 } })
  await saving.save(start)
  assert.deepEqual(pretend.calls, [])
  assert.equal(seen.states.at(-1), "saved")
  assert.equal(seen.kept, undefined)
})

test("saving: after a problem only when asked again, and the work is kept", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] })
  const pretend = server("down")
  const { saving, seen } = saver(pretend)
  await saving.save(work("a"))
  t.mock.timers.tick(600_000)
  assert.equal(seen.states.at(-1), "failed")
  assert.equal(seen.kept.name, "a")
  assert.deepEqual(pretend.calls, [["post", "a"]])
  // With something newer: first what may be there already, then that
  await saving.save(work("b"))
  assert.deepEqual(pretend.calls.slice(1), [["post", "a"], ["put", "b"]])
  assert.equal(seen.states.at(-1), "saved")
  assert.equal(pretend.designs.length, 1)
})

test("saving: a lost answer makes no second email, and no quarrel with oneself", async () => {
  const pretend = server("lost", undefined, undefined, "lost")
  const { saving, seen } = saver(pretend)
  await saving.save(work("a"))
  assert.equal(seen.kept.sent.name, "a")
  assert.equal(seen.kept.sent.id, pretend.designs[0].id)
  await saving.save(work("b"))
  assert.equal(pretend.designs.length, 1)
  assert.equal(pretend.designs[0].name, "b")
  assert.equal(seen.states.at(-1), "saved")
  await saving.save(work("c"))
  assert.equal(seen.states.at(-1), "failed")
  await saving.save(work("d"))
  assert.equal(seen.states.at(-1), "saved")
  assert.equal(pretend.designs[0].name, "d")
  assert.ok(!pretend.calls.some(([, name], at) => name === "d" && pretend.calls[at - 1][1] !== "c"))
})

test("saving: work that was left behind is sent once", async () => {
  const pretend = server("lost")
  const first = saver(pretend)
  await first.saving.save(work("a"))
  const { sent, ...kept } = structuredClone(first.seen.kept)
  const { saving, seen } = saver(pretend, { sent })
  await saving.save(kept)
  assert.equal(seen.states.at(-1), "saved")
  assert.deepEqual(pretend.calls, [["post", "a"], ["post", "a"]])
  assert.equal(pretend.designs.length, 1)
})

test("saving: a new email that somebody changed before we knew of it", async () => {
  const pretend = server("lost")
  const { saving, seen } = saver(pretend)
  await saving.save(work("a"))
  Object.assign(pretend.designs[0], { name: "theirs", revision: 2 })
  await saving.save(work("b"))
  assert.equal(seen.states.at(-1), "saved")
  assert.deepEqual(pretend.designs.map(({ name }) => name), ["theirs", "b"])
})

test("saving: what somebody else has changed is never written over", async () => {
  const pretend = server(409)
  const { saving, seen } = saver(pretend, { saved: { id: "d9", revision: 3 } })
  await saving.save(work("mine"))
  assert.equal(seen.problem.needs, "answer")
  await saving.save(work("mine 2"))
  assert.equal(pretend.calls.length, 1)
  assert.equal(seen.kept.name, "mine 2")
  await saving.saveAsNew(work("mine 3"))
  assert.deepEqual(pretend.designs.map(({ name }) => name), ["mine 3"])
  assert.equal(seen.states.at(-1), "saved")
})

test("work left behind is found again, the newest first, also of both editors", async () => {
  const kept = {}
  const hidden = (value) => ({ value, enumerable: false })
  Object.defineProperties(kept, {
    getItem: hidden((key) => kept[key] ?? null),
    setItem: hidden((key, value) => (kept[key] = value)),
    removeItem: hidden((key) => delete kept[key]),
  })
  Object.defineProperty(globalThis, "localStorage", { value: kept, configurable: true })
  const { findDrafts, keepDraft, throwAway } = await import("../lib/editor/drafts")
  const leave = (name, module, after) => {
    const own = keepDraft("me", { module })
    own.keep({ name, email: {} })
    own.close(after)
  }
  const found = async (...what) =>
    (await findDrafts("me", ...what)).map(({ unsaved }) => unsaved.name)

  // At once: what is just being left is waited for.
  leave("plain")
  assert.deepEqual(await found(undefined), ["plain"])
  assert.deepEqual(await found(undefined, "banner"), [])
  leave("from a banner", "banner", new Promise((resolve) => setTimeout(resolve, 20)))
  assert.deepEqual(await found(undefined, "banner"), ["from a banner"])
  assert.deepEqual(await found(undefined, "footer"), [])
  assert.deepEqual(await found("an-id"), [])
  assert.deepEqual(await findDrafts("you", undefined), [])

  const old = (key, name, at, id) =>
    localStorage.setItem(
      `sendbox:unsaved:${key}`,
      JSON.stringify({ name, email: {}, at, saved: id && { id, revision: 1 } })
    )
  old("me:1", "first", 10, "an-id")
  old("builder:me:2", "second", 20, "an-id")
  old("builder:you:3", "not mine", 30, "an-id")
  assert.deepEqual(await found("an-id"), ["second", "first"])
  const putBack = throwAway("sendbox:unsaved:builder:me:2")
  assert.deepEqual(await found("an-id"), ["first"])
  putBack()
  assert.deepEqual(await found("an-id"), ["second", "first"])

  // Looking at the older one doesn't make it the newest. A change does.
  const look = async (...changes) => {
    const own = keepDraft("me", { key: "sendbox:unsaved:me:1", at: 10 })
    const email = {}
    const saved = { id: "an-id", revision: 1 }
    for (const name of ["first", ...changes]) own.keep({ name, email, saved })
    own.close()
    return found("an-id")
  }
  assert.deepEqual(await look("first"), ["second", "first"])
  assert.deepEqual(await look("first 2"), ["first 2", "second"])
  assert.deepEqual(await look(), ["second", "first"])

  // One that is slow to save doesn't hold up another email.
  const slow = keepDraft("me")
  slow.keep({ name: "slow", email: {} })
  slow.close(new Promise((resolve) => setTimeout(resolve, 300)))
  const before = performance.now()
  assert.deepEqual(await found("an-id"), ["second", "first"])
  assert.ok(performance.now() - before < 200)
  assert.ok((await found(undefined)).includes("slow"))

  // Open somewhere: it belongs to whoever has it.
  const open = keepDraft("me", { key: "sendbox:unsaved:me:1" })
  await new Promise((resolve) => setTimeout(resolve, 20))
  assert.deepEqual(await found("an-id"), ["second"])
  const undo = open.throwAway()
  open.close()
  assert.deepEqual(await found("an-id"), ["second"])
  undo()
  assert.deepEqual(await found("an-id"), ["second", "first"])
})

test("a picture finds its block again, and never another one", () => {
  const image = (alt) => ({ type: "image", src: "", alt })
  const column = (...blocks) => ({ type: "container", blocks })
  const section = (...containers) => ({
    type: "stripe",
    structures: [{ type: "structure", containers }],
  })
  const email = {
    version: 1,
    background: "#ffffff",
    stripes: [
      section(column(image("a"), image("b")), column({ type: "text", text: "x" })),
      section(column({ type: "text", text: "y" }, { type: "text", text: "z" })),
    ],
  }
  const a = [0, 0, 0, 0]
  const find = (after, before = email) => change.findAgain(before, after, a)
  assert.deepEqual(find(change.changePart(email, a, { radius: 4 })), a)
  assert.deepEqual(find(change.copyPart(email, a).email), a)
  assert.equal(find(change.removePart(email, a)), undefined)
  // Within its column, into another one, and back again
  for (const to of [[0, 0, 0, 2], [0, 0, 1, 0], [1, 0, 0, 1], [2]]) {
    const { email: moved, path } = change.movePart(email, a, to)
    assert.deepEqual(find(moved), path, to.join())
    assert.deepEqual(change.findAgain(moved, email, path), a, to.join())
  }
})

test("links of videos", async () => {
  const { asLink, youtubeId } = await import("../lib/editor/videoLink")
  const id = "dQw4w9WgXcQ"
  for (const link of [
    `https://www.youtube.com/watch?v=${id}`,
    `https://youtube.com/watch?list=abc&v=${id}&t=30s`,
    `https://m.youtube.com/watch?v=${id}#a`,
    `https://youtu.be/${id}?si=abc`,
    `https://www.youtube.com/shorts/${id}`,
    `https://www.youtube.com/embed/${id}?start=3`,
    `https://www.youtube-nocookie.com/embed/${id}`,
    `https://www.youtube.com/live/${id}`,
  ]) {
    assert.equal(youtubeId(link), id, link)
    assert.equal(youtubeId(asLink(link.replace("https://", " "))), id)
  }
  for (const link of [
    "",
    "youtube",
    `https://youtube.com/watch?v=${id}x`,
    "https://www.youtube.com/@somebody",
    `https://youtube.com.example.org/watch?v=${id}`,
    `https://vimeo.com/${id}`,
  ]) {
    assert.equal(youtubeId(link), undefined, link)
  }
  assert.equal(asLink("vimeo.com/1"), "https://vimeo.com/1")
  assert.equal(asLink("http://a.b/c"), "http://a.b/c")
  for (const no of ["", "h", "https:/", "https://", "javascript:alert(1)", "a b.c", "https://a.b/ c", "mailto:a@b.c"]) {
    assert.equal(asLink(no), undefined, no)
  }
})

/** A block as a plain email has it, on a ground of its own */
const on = (background, ...blocks) => ({
  type: "stripe",
  structures: [{ type: "structure", background, containers: [container(...blocks)] }],
})
const colored = (color, more) => ({ ...text("a"), color, ...more })
const blocksOf = (email) =>
  email.stripes.flatMap((each) => each.structures.flatMap((row) => row.containers.flatMap(({ blocks }) => blocks)))

test("colors: mixing, light and dark, and there and back", () => {
  assert.equal(colors.mix("#000000", "#ffffff", 0.5), "#808080")
  assert.ok(colors.isDark("#1d4fc4") && colors.isDark("#14171e"))
  assert.ok(!colors.isDark("#f9f9ed") && !colors.isDark("#ffd84d"))
  for (const color of ["#103b05", "#ffffff", "#000000", "#e7a4c0", "#0f766e"]) {
    assert.equal(colors.fromHsv(colors.toHsv(color)), color)
  }
  assert.equal(colors.typedColor(" ABC "), "#aabbcc")
  assert.equal(colors.typedColor("#12345"), undefined)
})

test("every look of a button is known again, and keeps its colors", () => {
  for (const ground of ["#ffffff", "#14171e"]) {
    const first = looks.makeLook("round", "#103b05", "#fbfff9", ground)
    for (const name of looks.buttonLooks) {
      const look = looks.changeLookTo(name, first, ground)
      assert.equal(looks.nameOfLook(look), name)
      assert.equal(looks.strongColor(look), "#103b05", name)
      const other = looks.withColor(look, "#aa0000")
      assert.equal(looks.colorOfLook(other), "#aa0000", name)
    }
  }
  for (const name of looks.socialLooks) {
    const look = looks.makeSocialLook(name, "#103b05")
    assert.equal(looks.nameOfSocialLook(look), name)
    assert.equal(looks.colorOfSocial(look), "#103b05")
  }
})

test("the color of all texts keeps what is paler, by hand, or on the opposite", () => {
  const before = freeze(
    email(
      on("#ffffff", colored("#222222"), colored("#8a8a8a"), colored("#ff0000", { byHand: ["color"] })),
      on("#14171e", colored("#ffffff"))
    )
  )
  const after = page.setPageColor(before, before, "#0000aa")
  const [main, pale, own, light] = blocksOf(after)
  assert.equal(after.style.color, "#0000aa")
  assert.equal(main.color, undefined, "follows the email")
  assert.ok(pale.color !== "#8a8a8a" && colors.lightness(pale.color) > colors.lightness("#0000aa") + 20)
  assert.deepEqual([own.color, light.color], ["#ff0000", "#ffffff"])
  // On the way over white, nothing gets lost.
  const over = page.setPageColor(before, before, "#ffffff")
  assert.deepEqual(page.setPageColor(over, before, "#0000aa"), after)
  assert.equal(page.pageLook(after).color, "#0000aa")
})

test("letters, links and buttons of the whole email", () => {
  const dark = { background: "#103b05", color: "#ffffff" }
  const button = (more) => ({ type: "button", text: "a", link: "", ...more })
  const before = freeze(
    email(on("#ffffff", { ...text("a"), font: "serif" }, { ...text("b"), font: "mono", byHand: ["font"] }, button(dark), button({ color: "#777777", border: { width: 1, color: "#777777" } }), button({ background: "#ff0000", byHand: ["look"] })))
  )
  const fonts = blocksOf(page.setPageFont(before, "sans"))
  assert.deepEqual([fonts[0].font, fonts[1].font], [undefined, "mono"])

  const round = page.setPageButtonLook(before, "round")
  const [, , main, pale, own] = blocksOf(round)
  assert.deepEqual(looks.lookOf(main), {}, "follows the email")
  assert.deepEqual(round.style.button, { ...dark, radius: 99 })
  assert.equal(pale.background, "#777777", "keeps its color")
  assert.equal(own.background, "#ff0000")

  const red = page.setPageButtonColor(before, before, "#aa0000", "shape")
  assert.equal(red.style.button.background, "#aa0000")
  assert.equal(blocksOf(red)[3].border.color, "#777777")
  assert.equal(page.setPageLinkColor(before, before, "#aa0000").style.linkColor, "#aa0000")
})

test("a change of the whole email leaves the other parts the same objects", () => {
  const before = freeze(email(on("#ffffff", { ...text("a"), font: "serif" }), on("#ffffff", text("b"))))
  const after = page.setPageFont(before, "mono")
  assert.notEqual(after.stripes[0], before.stripes[0])
  assert.equal(after.stripes[1], before.stripes[1])
})

test("Page works on every ready-made email, and nothing says so in the HTML", () => {
  for (const ready of readyMade) {
    let all = freeze(structuredClone(readyMadeAsEmail(ready)))
    const look = page.pageLook(all)
    all = page.setPageColor(all, all, look.color)
    all = page.setPageFont(all, "serif")
    all = page.setPageLinkColor(all, all, "#aa0000")
    for (const name of looks.buttonLooks) all = page.setPageButtonLook(all, name)
    all = page.setPageButtonColor(all, all, "#0000aa", "shape")
    const html = renderEmail(all)
    assert.ok(html.includes("</html>") && !html.includes("byHand"))
  }
})

test("new blocks look like the rest, and can be read on a dark ground", () => {
  const all = email(on("#14171e", colored("#eeeeee", { font: "serif", size: 17 }), { type: "button", text: "a", link: "", background: "#ffd84d", color: "#000000" }))
  const make = (kind, to = [0, 0, 0, 1]) => likeTheRest(all, newBlock(kind), to)
  assert.deepEqual([make("text").color, make("text").font, make("text").size], ["#eeeeee", "serif", 17])
  assert.equal(make("heading").size, 36)
  assert.equal(make("button").background, "#ffd84d")
  assert.ok(!colors.isDark(make("social").background))
  assert.equal(make("text").byHand, undefined)
  const added = change.addPart(all, make("text", [1]), [1]).email
  assert.equal(added.stripes[1].structures[0].background, "#14171e", "like the section above")
  assert.equal(likeTheRest(all, newSection(newColumns([1, 1])), [0]).structures[0].background, "#14171e")
  // Nothing to look like yet
  const first = likeTheRest(email(), newBlock("text"), [0])
  assert.deepEqual([first.color, first.font, first.size], [undefined, undefined, undefined])
  assert.equal(change.addPart(email(), first, [0]).email.stripes[0].structures[0].background, "#ffffff")
  assert.deepEqual(kindLook(all, undefined).size, 17)
})

test("a section is one thing, however many rows it has", () => {
  const two = freeze({ type: "stripe", padding: 10, structures: [row(container(text("a"))), row(container(text("b")), container(text("c")))] })
  const now = section.sectionSettings(two)
  assert.deepEqual([now.above, now.below, now.beside, now.columnsRow, now.between], [10, 10, 30, 1, 20])
  const more = section.setSpace(two, "above", 40)
  assert.deepEqual([section.sectionSettings(more).above, section.sectionSettings(more).below], [40, 10])
  assert.equal(section.sectionSettings(section.setSpace(two, "beside", 12)).beside, 12)
  const red = section.setBackground(two, "#ff0000")
  assert.ok(red.structures.every(({ background }) => background === "#ff0000"))
  assert.equal(section.sectionSettings(section.setBackground(red)).background, undefined)
  assert.equal(section.setColumns(two, { gap: 5 }).structures[0].gap, undefined)
  assert.equal(section.setColumns(two, { gap: 5 }).structures[1].gap, 5)
})

test("links to pages, addresses and phone numbers", () => {
  assert.equal(asAnyLink("example.com/a"), "https://example.com/a")
  assert.equal(asAnyLink("hello@example.com"), "mailto:hello@example.com")
  assert.equal(asAnyLink("+1 (416) 555-0100"), "tel:+14165550100")
  for (const wrong of ["", "example", "https://", "javascript:alert(1)", "a b.com"]) {
    assert.equal(asAnyLink(wrong), undefined, wrong)
  }
})

test("the bars never lie on the text they belong to", () => {
  const bar = { width: 177, height: 38 }
  const view = { left: -26, top: 1000, width: 1068, height: 800 }
  const at = (top, height, left = 248, width = 520) => placeTextBar({ left, top, width, height }, bar, view)
  assert.deepEqual(at(1200, 60), { how: "above", left: 591, top: 1150 })
  assert.deepEqual(at(1010, 60), { how: "below", left: 591, top: 1082 })
  assert.deepEqual(at(700, 2000), { how: "edge", left: 782, top: 1000 })
  assert.equal(at(700, 700, 208, 600).how, "edge")
  const free = () => false
  const part = { left: 248, top: 1200, width: 520, height: 60 }
  const name = { width: 150, height: 38 }
  assert.deepEqual(placeNameBar(part, name, view, undefined, free), { left: 248, top: 1150 })
  assert.deepEqual(placeNameBar(part, name, view, { left: 390, top: 1150, ...bar }, free), { left: 84, top: 1200 })
  assert.equal(placeNameBar(part, name, view, undefined, () => true), undefined)
})

test("a caret in a link finds all of it, also with bold words in between", () => {
  const { linkAround } = words
  const link = "https://sendbox.test"
  const all = ["Read ", { text: "the ", link }, { text: "news", link, bold: true }, " or not"]
  assert.deepEqual(linkAround(all, 7), { from: 5, to: 13 })
  assert.deepEqual(linkAround(all, 11), { from: 5, to: 13 })
  assert.deepEqual(linkAround(all, 5), { from: 5, to: 13 })
  assert.deepEqual(linkAround(all, 13), { from: 5, to: 13 })
  assert.equal(linkAround(all, 3), undefined)
  assert.equal(linkAround(all, 16), undefined)
  assert.equal(linkAround("plain", 2), undefined)
})

test("a section that is kept looks the same without its email", () => {
  const style = {
    font: "serif",
    color: "#111111",
    linkColor: "#0000aa",
    button: { background: "#00aa00", color: "#fefefe", radius: 9 },
  }
  const blocks = [
    { type: "text", text: ["Read ", { text: "this", link: "https://sendbox.test" }], byHand: ["font"], font: "mono" },
    { type: "button", text: "Go", link: "" },
    { type: "button", text: "Own", link: "", border: { width: 1, color: "#222222" } },
    { type: "menu", items: [{ text: "Home", link: "" }] },
    { type: "spacer", height: 5 },
  ]
  const own = freeze({ ...email(stripe({ ...row(container(...blocks)), background: "#eeeeee" })), style })
  const kept = sectionToKeep(own, 0)
  assert.equal(renderEmail(email(kept)), renderEmail(own))
  // It still follows the next email, except for what was changed by hand.
  assert.deepEqual(kept.structures[0].containers[0].blocks[0].byHand, ["font"])
  assert.ok(kept.structures[0].containers[0].blocks.slice(1).every((each) => !("byHand" in each)))
  for (const each of readyMade.filter(({ category }) => category === "full")) {
    const whole = readyMadeAsEmail(each)
    whole.stripes.forEach((_, at) => {
      const { background, structures } = sectionToKeep(whole, at)
      assert.ok(background || structures.every((each) => each.background), each.name)
    })
  }
})

test("the picture of a kept section is never empty", () => {
  const only = (showOn) => ({ ...text(showOn), showOn })
  const both = freeze(stripe(row(container(only("phone"), only("computer")))))
  assert.equal(sectionToShow(both), both)
  const phone = freeze({ ...both, showOn: "phone" })
  const inside = freeze(stripe(row(container(only("phone")))))
  for (const section of [phone, inside]) {
    assert.ok(!renderEmail(email(sectionToShow(section))).includes('class="p"'))
  }
})

test("a kept section is called like its first words", () => {
  const called = (...blocks) => firstWords(stripe(row(container(...blocks))))
  assert.equal(called({ type: "spacer", height: 5 }, text(" \n Smarter   search\nMore")), "Smarter search")
  assert.equal(called(text(["The ", { text: "ring", bold: true }])), "The ring")
  assert.equal(called({ type: "button", text: "Go", link: "" }), "Go")
  assert.equal(called(text("")), "")
  const long = called(text("Everything we have finished in the last four weeks"))
  assert.equal(long, "Everything we have finished in the last")
  assert.equal(called(text("a".repeat(90))).length, 40)
})

test("a smaller page has its boxes in the same places", () => {
  const box = { left: 100, top: 40, width: 600, height: 80 }
  assert.deepEqual(scaleBox(box, 0.5), { left: 50, top: 20, width: 300, height: 40 })
  const page = { left: 200, top: 0, width: 400, height: 1000 }
  assert.deepEqual(keepInside(box, page, 4), { left: 204, top: 40, width: 392, height: 80 })
  assert.equal(keepInside({ ...box, left: 700 }, page, 4).width, 0)
})

test("the panels take no room from the page, and never cover the email", () => {
  for (let window = 1100; window <= 2600; window += 20) {
    for (const width of [undefined, 360, 402, 600, 744, 1024, 1536, 2560]) {
      const open = layOf("editing", window, width)
      const whole = layOf("whole", window, width)
      assert.deepEqual([whole.shift, whole.inner], [0, 0])
      // The structure ends 304 px from the left, the panel starts 384 px from the right.
      const half = (Math.min(width ?? 600, 600) * open.scale) / 2
      const middle = window / 2 + open.shift + open.inner
      assert.ok(middle - half >= 304 && middle + half <= window - 384, `${window} ${width}`)
      assert.ok(window / 2 + open.shift - open.page / 2 >= 48 - 0.01, `${window} ${width}`)
      if (!width) assert.deepEqual([open.page, open.shift], [whole.page, 0])
      if (window >= 1320) assert.equal(open.scale, whole.scale)
      if (window >= 1400) assert.deepEqual([open.shift, open.inner], [0, 0])
    }
  }
})

test("the list shows sections, blocks, and columns where there are several", () => {
  const two = { type: "structure", containers: [container(text("a"), text("b")), container()] }
  const all = freeze(email(stripe(row(container(text("one")))), stripe(two, row(container(text("c")))), stripe(row(container()))))
  const show = (open) => tree.linesOf(all, new Set(open)).map(({ path, level, place, count, opens }) => [path.join("."), level, `${place}/${count}`, opens])
  assert.deepEqual(show([]), [["0", 1, "1/3", true], ["1", 1, "2/3", true], ["2", 1, "3/3", false]])
  assert.deepEqual(show([1, 2]), [
    ["0", 1, "1/3", true],
    ["1", 1, "2/3", true],
    ["1.0.0", 2, "1/3", false],
    ["1.0.0.0", 3, "1/2", false],
    ["1.0.0.1", 3, "2/2", false],
    ["1.0.1", 2, "2/3", false],
    ["1.1.0.0", 2, "3/3", false],
    ["2", 1, "3/3", false],
  ])
  const lines = tree.linesOf(all, new Set([1]))
  assert.equal(tree.lineOf(lines, [0, 0, 0, 0]), 0)
  assert.equal(tree.lineOf(lines, [1, 0, 0, 1]), 4)
  assert.equal(tree.lineOf([], [0]), -1)
})

test("names in the list: words, what a picture shows, or nothing", () => {
  const picture = { type: "image", src: "", alt: " A ring ", width: 10 }
  assert.equal(tree.ownName(text("  Two\nlines ")), "Two")
  assert.equal(tree.ownName(picture), "A ring")
  assert.equal(tree.ownName({ type: "divider" }), "")
  assert.equal(tree.ownName(stripe(row(container({ type: "divider" }, picture)))), "A ring")
  assert.equal(tree.ownName(stripe(row(container(picture, text("Hello"))))), "Hello")
})

test("moving by the list: everywhere it lands, the email can do it, and nothing is lost", () => {
  const two = { type: "structure", containers: [container(text("a"), text("b")), container()] }
  const all = freeze(email(stripe(row(container(text("one")))), stripe(two), stripe(row(container(text("c"), text("d")))), stripe(row(container()))))
  const words = (each) => [...JSON.stringify(each).matchAll(/"text":"([^"]*)"/g)].map(([, word]) => word).sort()
  const reached = new Set()
  for (const open of [[], [0, 1, 2, 3], [1]]) {
    const lines = tree.linesOf(all, new Set(open))
    for (const { path: from, part } of tree.linesOf(all, new Set([0, 1, 2, 3]))) {
      if (from.length === 3) continue
      for (let y = -1; y <= lines.length + 1; y += 0.1) {
        const place = tree.listPlaceAt(all, lines, part, y)
        assert.ok(place && change.canPut(all, part, place.to), `${from} ${y}`)
        assert.ok(place.line >= 0 && place.line <= lines.length)
        const { email: moved, path } = change.movePart(all, from, place.to)
        assert.deepEqual(words(moved), words(all))
        assert.equal(parts.partAt(moved, path).type, part.type)
        if (from.length === 4) reached.add(place.to.join("."))
      }
    }
  }
  // Every place that a block can have, but for a section of its own before the first
  for (const to of ["0", "1", "2", "3", "4", "0.0.0.0", "0.0.0.1", "1.0.0.0", "1.0.0.1", "1.0.0.2", "1.0.1.0", "2.0.0.0", "2.0.0.1", "2.0.0.2", "3.0.0.0"]) {
    assert.ok(reached.has(to), to)
  }
})

test("open sections stay open wherever they go", () => {
  const all = freeze(email(...["a", "b", "c", "d"].map((each) => stripe(row(container(text(each), text(`${each}2`)))))))
  const follow = (after) => [...tree.followSections(all, after)].sort(([a], [b]) => a - b).map(([, now]) => now)
  assert.deepEqual(follow(all), [0, 1, 2, 3])
  assert.deepEqual(follow(change.movePart(all, [0], [3]).email), [2, 0, 1, 3])
  assert.deepEqual(follow(change.movePart(all, [0, 0, 0, 0], [3, 0, 0, 0]).email), [0, 1, 2, 3])
  assert.deepEqual(follow(change.copyPart(all, [1]).email), [0, 1, 3, 4])
  assert.deepEqual([...tree.followSections(all, change.removePart(all, [1]))], [[0, 0], [2, 1], [3, 2]])
  const one = freeze(email(stripe(row(container(text("x")))), stripe(row(container(text("y"), text("z"))))))
  const { email: gone } = change.movePart(one, [0, 0, 0, 0], [1, 0, 0, 1])
  assert.deepEqual([...tree.followSections(one, gone)], [[1, 0]])
  assert.deepEqual([...tree.followSections(one, change.changePart(one, [0, 0, 0, 0], { text: "new" }))].sort(), [[0, 0], [1, 1]])
})
