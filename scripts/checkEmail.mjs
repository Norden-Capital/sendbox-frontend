/** Checks the email HTML. Run it with: node scripts/checkEmail.mjs */
import assert from "node:assert/strict"
import { existsSync } from "node:fs"
import { registerHooks } from "node:module"
import test from "node:test"

// Node wants the .ts that the rest of the project leaves out.
registerHooks({
  resolve(name, context, next) {
    if (!name.startsWith(".") || name.endsWith(".mjs")) return next(name, context)
    try {
      return next(`${name}.ts`, context)
    } catch {
      return next(`${name}/index.ts`, context)
    }
  },
})

const { renderEmail } = await import("../lib/email/render")
const { exportEmail, fileNameOf } = await import("../lib/email/export")
const { moduleAsEmail } = await import("../lib/email/module")
const { readyMade, readyMadeAsEmail, readyMadeCategories, readyMadeIn } = await import(
  "../lib/email/modules/readyMade"
)
const { findLostPictures, watchPictures } = await import("../lib/email/lostPictures")
const { previewSandbox, renderPreview } = await import("../lib/email/preview")
const { harmlessHtml } = await import("../lib/email/html")
const { checkEmail } = await import("../lib/email/checks")
const { samplePhrases, samplesIn } = await import("../lib/email/samples")
const { safeLink, safePicture } = await import("../lib/email/safe")

const withBlocks = (...blocks) =>
  renderEmail(
    moduleAsEmail({
      version: 1,
      id: "test",
      name: "Test",
      content: { type: "container", blocks },
    })
  )

/** Every tag that is opened is closed again, in the right order. */
function assertBalanced(html) {
  const plain = html.replace(/<!--[^]*?-->|<!DOCTYPE[^>]*>|<style>[^]*?<\/style>/g, "")
  const open = []
  for (const [, closing, tag] of plain.matchAll(/<(\/?)([a-z][a-z\d]*)[^>]*>/g)) {
    if (["br", "hr", "img", "meta"].includes(tag)) continue
    if (closing) assert.equal(open.pop(), tag)
    else open.push(tag)
  }
  assert.deepEqual(open, [])
}

test("text is escaped everywhere", () => {
  const bad = `<script>alert("1")</script>`
  const html = withBlocks(
    { type: "text", text: [bad, { text: bad, link: "https://example.com" }] },
    { type: "button", text: bad, link: `https://example.com/"onclick="x` },
    { type: "image", src: "https://example.com/a.png", alt: `"><script>` },
    { type: "menu", items: [{ text: bad, link: "https://example.com" }] }
  )
  assert.ok(!/<script|"onclick/.test(html))
  assert.ok(html.includes("&lt;script&gt;alert(&quot;1&quot;)"))
  assertBalanced(html)
})

test("only http, https, mailto and tel links", () => {
  for (const good of [
    "https://example.com/a?b=1&c=2",
    "HTTP://example.com",
    "mailto:hello@example.com",
    "tel:+15550100",
  ]) {
    assert.equal(safeLink(good), good)
  }
  for (const bad of [
    "javascript:alert(1)",
    "JaVaScRiPt:alert(1)",
    "java\nscript:alert(1)",
    "\u0001javascript:alert(1)",
    "data:text/html,x",
    "vbscript:x",
    "//example.com",
    "/admin",
    "https:/\\example.com",
    "",
  ]) {
    assert.equal(safeLink(bad), undefined, bad)
  }
  const html = withBlocks({ type: "button", text: "Go", link: "javascript:x" })
  assert.ok(!/<a |javascript/.test(html))
})

test("pictures: https or ours, with the address of SENDBOX", () => {
  const origin = "https://app.example.com"
  assert.equal(safePicture("/email/a/b.png", origin), `${origin}/email/a/b.png`)
  assert.equal(safePicture("/files/a1.jpg", origin), `${origin}/files/a1.jpg`)
  for (const bad of ["/api/me", "/email/../api/me", "/files/../api/me", "data:image/svg+xml,x", "a.png"]) {
    assert.equal(safePicture(bad, origin), undefined, bad)
  }
})

test("colors and sizes from outside can't bring anything along", () => {
  const html = withBlocks(
    { type: "text", text: "a", color: `#fff;"><b>`, size: "9;x" },
    { type: "divider", color: "red;", align: `"><i>` }
  )
  assert.ok(!/<b>|<i>|9;x|red;/.test(html))
})

test("the style of the email fills in what a block doesn't say", () => {
  const style = {
    font: "serif",
    color: "#111111",
    linkColor: "#0000aa",
    button: { background: "#00aa00", color: "#fefefe", edge: { width: 4, color: "#007700" }, underline: true },
  }
  const draw = (block, email = { style }) =>
    renderEmail({ ...moduleAsEmail({ version: 1, id: "a", name: "A", content: { type: "container", blocks: [block] } }), ...email })
  const button = { type: "button", text: "Go", link: "https://a.example" }
  const words = { type: "text", text: ["a", { text: "b", link: "https://a.example" }] }
  assert.match(draw(words), /font-family:Georgia[^"]*color:#111111/)
  assert.match(draw(words), /color:#0000aa;text-decoration:underline/)
  assert.match(draw({ ...words, color: "#333333", font: "sans" }), /font-family:Helvetica Neue[^"]*color:#333333/)
  assert.match(draw(button), /background-color:#00aa00;border-bottom:4px solid #007700/)
  assert.match(draw(button), /color:#fefefe;text-align:center;text-decoration:underline/)
  // Any look of its own, and nothing of the usual one is taken
  const own = draw({ ...button, radius: 0 })
  assert.ok(!own.includes("#00aa00") && !own.includes("#007700") && !own.includes("#fefefe"))
  for (const html of [draw(words), draw(button), own]) assertBalanced(html)
})

test("social links in every look, and a video", () => {
  const networks = [{ network: "facebook", link: "https://facebook.com" }]
  const draw = (more) => withBlocks({ type: "social", networks, ...more })
  assert.match(draw({}), /bgcolor="#222222" style="background-color:#222222;border-radius:17px[^>]*><a[^>]*><img src="\/email\/social\/facebook-light.png" alt="Facebook"/)
  assert.match(draw({ shape: "square", size: 40, ownColors: true }), /width="40"[^>]*background-color:#1877f2;border-radius:0px[^>]*><a[^>]*><img[^>]*-light.png/)
  const outline = draw({ look: "outline", shape: "rounded", size: 40, background: "#aa0000" })
  assert.match(outline, /width="36"[^>]*style="border:2px solid #aa0000;border-radius:10px/)
  assert.match(outline, /facebook-dark.png/)
  assert.match(draw({ look: "outline", ownColors: true }), /facebook-own.png/)
  assert.match(draw({ look: "plain", color: "#fafafa" }), /facebook-light.png" alt="Facebook" width="34"/)
  assert.ok(!draw({ look: "plain" }).includes("bgcolor=\"#222222\""))
  for (const network of ["facebook", "instagram", "linkedin", "tiktok", "x", "youtube"]) {
    for (const sign of ["light", "dark", "own"]) {
      assert.ok(existsSync(`public/email/social/${network}-${sign}.png`), network + sign)
    }
  }
  assert.match(draw({ size: 500 }), /width="80"/)
  const video = withBlocks({ type: "video", link: "https://youtu.be/x", src: "/files/a.jpg", alt: "Our film" })
  assert.match(video, /<a href="https:\/\/youtu.be\/x"[^>]*><img class="i" src="\/files\/a.jpg" alt="Our film"/)
  assertBalanced(video + outline)
})

test("own HTML: only harmless tags, all closed", () => {
  const clean = (html) => harmlessHtml(html, "")
  assert.equal(clean("<b>a<i>b"), "<b>a<i>b</i></b>")
  assert.equal(clean("a</td></tr></table>b"), "ab")
  assert.equal(clean("<td>a</td>"), "a")
  assert.equal(clean("<script>x</script><!-- y -->z"), "z")
  assert.equal(clean("<img src=x onerror=alert(1)>"), "<img>")
  assert.equal(clean(`<a href="&#106;avascript:x" onclick='y'>a</a>`), "<a>a</a>")
  assert.equal(clean(`<p style="background:url(x)">a</p>`), "<p>a</p>")
  assert.equal(clean("1 < 2 &amp; 3"), "1 &lt; 2 &amp; 3")
  assert.equal(
    clean(`<table><tr><td align=center>a</table>`),
    `<table><tr><td align="center">a</td></tr></table>`
  )
  assert.equal(clean("<scr<script></script>ipt>x"), "x")
})

test("a preview runs no scripts, and only it carries the policy", () => {
  // Together with allow-same-origin, allow-scripts would undo the whole sandbox.
  assert.equal(previewSandbox, "allow-same-origin")
  const policy = /<meta http-equiv="Content-Security-Policy" content="([^"]*)">/
  const [email] = readyMade
  const [, rules] = renderPreview(readyMadeAsEmail(email), email.name).match(/<head>\s*(<meta[^>]*>)/)
  assert.match(rules, policy, "first in the head")
  assert.match(rules, /default-src 'none'/)
  assert.ok(!rules.includes("script-src"))
  assert.ok(!policy.test(renderEmail(readyMadeAsEmail(email))))
})

test("every ready-made module becomes a sound email", () => {
  assert.equal(new Set(readyMade.map(({ id }) => id)).size, readyMade.length)
  for (const category of readyMadeCategories) {
    assert.ok(readyMadeIn(category).length, category)
  }
  for (const each of readyMade) {
    const html = renderEmail(readyMadeAsEmail(each), { title: each.name })
    for (const [, src] of html.matchAll(/<img[^>]* src="([^"]*)"/g)) {
      assert.ok(existsSync(`public${src}`), `${each.id} shows ${src}`)
    }
    assertBalanced(html)
    assert.ok(!/undefined|NaN|\[object/.test(html), each.id)
    assert.ok(html.length < 100_000, "Gmail cuts emails off at 102 KB")
    const outlook = html.match(/<!--\[if mso\]>[^]*?<!\[endif\]-->/g) ?? []
    const tables = outlook.join("").match(/<\/?table/g) ?? []
    const opened = tables.filter((tag) => tag === "<table").length
    assert.equal(opened * 2, tables.length, `Outlook tables of ${each.id}`)
  }
})

test("pictures of modules that are gone are still there, as saved emails show them", () => {
  for (const name of ["bottle-square", "calendar", "city-wide", "gift-square", "lamp", "phone", "plant", "shoe", "shoe-square"]) {
    assert.ok(existsSync(`public/email/modules/${name}.png`), name)
  }
})

/** How far each section and each row in it goes on under the next, as "0.1". */
const reaches = (html) =>
  Object.fromEntries(
    [...html.matchAll(/<td data-part="(\d+(?:\.\d+)?)"[^>]*? style="([^"]*)"/g)].map(
      ([, part, look]) => [part, look.match(/box-shadow:0 (\d)px 0 (#\w+)/)?.slice(1).join(" ")]
    )
  )

test("no thin lines between colored rows, on screens with parts of pixels", () => {
  const words = { type: "text", text: ["Words"] }
  const box = (background, more = {}, block = words) => ({
    type: "structure",
    background,
    containers: [{ type: "container", blocks: [block] }],
    ...more,
  })
  const stripe = (structures, more = {}) => ({ type: "stripe", structures, ...more })
  const see = (...stripes) =>
    reaches(renderEmail({ version: 1, background: "#ffffff", stripes }, { marks: true }))

  const red = "#aa0000"
  const blue = "#0000aa"
  assert.equal(see(stripe([box(red), box(blue)]))["0.0"], `5 ${red}`)
  assert.equal(see(stripe([box(red)]), stripe([box(blue)]))["0.0"], `5 ${red}`)
  assert.equal(
    see(stripe([], { background: red, padding: 9 }), stripe([], { background: blue, padding: 9 }))[0],
    `5 ${red}`
  )
  // Never where one would see it
  const line = { type: "divider", color: blue, width: 1 }
  const thin = box(blue, { padding: 0 }, line)
  assert.equal(see(stripe([box(red), thin]))["0.0"], `1 ${red}`)
  assert.equal(see(stripe([box(red), thin, box()]))["0.0"], `1 ${red}`)
  assert.equal(see(stripe([box(red), thin, box(blue)]))["0.0"], `5 ${red}`)
  assert.equal(see(stripe([box(red), thin]), stripe([box(blue)]))["0.0"], `5 ${red}`)
  for (const next of [
    box(undefined),
    box(blue, { radius: 8 }),
    box(blue, { padding: 0, containers: [{ type: "container", blocks: [] }] }),
    box(blue, { padding: 0 }, { ...words, showOn: "phone" }),
  ]) {
    assert.equal(see(stripe([box(red), next]))["0.0"], undefined)
  }
  assert.equal(see(stripe([box(red, { radius: 8 }), box(blue)]))["0.0"], undefined)
  assert.equal(see(stripe([box(red)], { padding: 9 }), stripe([box(blue)]))["0.0"], undefined)
  assert.equal(
    see(stripe([box(red)]), stripe([box(blue)], { showOn: "phone" }), stripe([box()]))["0.0"],
    undefined
  )

  // In the ready-made ones, wherever one color meets the next
  let joins = 0
  for (const each of readyMade) {
    const { stripes } = readyMadeAsEmail(each)
    const found = reaches(renderEmail(readyMadeAsEmail(each), { marks: true }))
    const rows = stripes.flatMap(({ structures, padding }, at) =>
      structures.map((one, row) => ({
        part: `${at}.${row}`,
        color: one.radius ? undefined : one.background,
        first: row === 0 && padding,
        last: row === structures.length - 1 && padding,
      }))
    )
    rows.slice(1).forEach((next, at) => {
      const { part, color, last } = rows[at]
      if (!color || !next.color || last || next.first) return
      joins++
      assert.ok(found[part], `${each.id}: ${part}`)
    })
  }
  assert.ok(joins > 100)
})

test("parts only for computers or only for phones", () => {
  const html = renderEmail({
    version: 1,
    background: "#ffffff",
    stripes: [
      { type: "stripe", showOn: "phone", structures: [{ type: "structure", containers: [
        { type: "container", blocks: [{ type: "text", text: "only phones" }] },
        { type: "container", blocks: [] },
      ] }] },
      { type: "stripe", structures: [{ type: "structure", containers: [
        { type: "container", blocks: [{ type: "text", text: "only computers", showOn: "computer" }] },
      ] }] },
    ],
  })
  assertBalanced(html)
  const outlook = html
    .replace(/<!--\[if !mso\]><!-->[^]*?<!--<!\[endif\]-->/g, "")
    .replace(/<!--\[if mso\]>|<!\[endif\]-->/g, "")
  assert.ok(!outlook.includes("only phones"))
  assert.ok(outlook.includes("only computers"))
  assert.equal(outlook.match(/<table/g).length, outlook.match(/<\/table>/g).length)
  assert.match(html, /<tr class="p" style="display:none">/)
  assert.match(html, /<tr class="d">/)
})

test("small pictures stay small on phones, and links can go without a line", () => {
  const image = { type: "image", src: "https://example.com/a.png", alt: "" }
  assert.ok(withBlocks(image).includes('<img class="i"'))
  assert.ok(!withBlocks({ ...image, width: 105 }).includes('class="i"'))
  const link = (underline) =>
    withBlocks({ type: "text", text: [{ text: "a", link: "https://example.com", underline }] })
  assert.ok(link(undefined).includes("text-decoration:underline"))
  assert.ok(!link(false).includes("text-decoration:underline"))
})

test("what is exported works in any program", () => {
  const origin = "https://app.example.com"
  for (const each of readyMade) {
    const email = readyMadeAsEmail(each)
    const { html, size, isLong, hasLocalPictures } = exportEmail(email, each.name, origin)
    for (const [, src] of html.matchAll(/ src="([^"]*)"/g)) assert.match(src, /^https:\/\//, each.name)
    assert.ok(!/data-part|byHand|localhost|decoding=/.test(html), each.name)
    assert.ok(size > 1 && !isLong && !hasLocalPictures, `${each.name}: ${size} KB`)
  }
  const block = { type: "text", text: "a", byHand: ["color"], color: "#123456" }
  const one = (blocks) => moduleAsEmail({ version: 1, id: "a", name: "A", content: { type: "container", blocks } })
  assert.ok(!exportEmail(one([block]), "A", origin).html.includes("byHand"))
  assert.ok(exportEmail(one([{ ...block, text: "é".repeat(46_000) }]), "A", origin).isLong)

  const picture = one([{ type: "image", src: "/files/a.png", alt: "" }])
  for (const here of ["http://localhost:3000", "http://127.0.0.1:3000", "http://192.168.1.9", "http://a.localhost"]) {
    assert.ok(exportEmail(picture, "A", here).hasLocalPictures, here)
    assert.ok(!exportEmail(one([block]), "A", here).hasLocalPictures, here)
  }
  assert.ok(!exportEmail(picture, "A", origin).hasLocalPictures)
})

test("names of files that every computer takes", () => {
  assert.equal(fileNameOf("Monthly update"), "Monthly update.html")
  assert.equal(fileNameOf(' 50% off: "today"/now? '), "50% off today now.html")
  assert.equal(fileNameOf("..."), "Email.html")
  assert.equal(fileNameOf("Été 2027."), "Été 2027.html")
})

test("a picture that is lost without a word comes back", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] })
  /** Like the one of a browser. `answers` says what happens when it is asked for. */
  class FakeImage extends EventTarget {
    src = "https://sendbox.test/a.jpg"
    complete = true
    naturalWidth = 0
    asked = 0
    constructor(...answers) {
      super()
      this.answers = answers
    }
    getAttribute() {
      return this.src
    }
    setAttribute(_, src) {
      this.src = src
      this.asked++
      const answer = this.answers.shift() ?? "error"
      this.naturalWidth = answer === "load" ? 600 : 0
      if (answer !== "silence") this.dispatchEvent(new Event(answer))
    }
  }
  const pages = []
  const show = (...images) => {
    const page = { back: 0 }
    page.close = watchPictures({ getPage: () => ({ images }), onBack: () => page.back++ })
    pages.push(page)
    return page
  }
  const settle = (ms = 0) => {
    for (let at = 0; at < 4; at++) t.mock.timers.tick(at ? 0 : ms)
  }

  // Dropped while the same picture was loading in another frame: no event at all
  const image = new FakeImage("load", "load")
  image.naturalWidth = 600
  const page = show(image)
  const inHand = show()
  settle()
  assert.equal(image.asked, 0)
  image.naturalWidth = 0
  inHand.close()
  settle()
  assert.deepEqual([image.asked, image.naturalWidth, page.back], [1, 600, 1])
  // And the same once more
  image.naturalWidth = 0
  show().close()
  settle()
  assert.deepEqual([image.asked, page.back], [2, 2])

  // The second request is lost in silence too, and then another frame goes away.
  const twice = new FakeImage("silence", "load")
  show(twice)
  settle()
  assert.deepEqual([twice.asked, twice.naturalWidth], [1, 0])
  show().close()
  settle()
  settle(1000)
  assert.deepEqual([twice.asked, twice.naturalWidth], [2, 600])

  // One that doesn't exist isn't asked for forever.
  const missing = new FakeImage()
  show(missing)
  for (let at = 0; at < 20; at++) {
    settle(10_000)
    findLostPictures()
  }
  assert.equal(missing.asked, 4)
  // Until there is another one in its place
  missing.src = "https://sendbox.test/b.jpg"
  missing.answers = ["load"]
  findLostPictures()
  settle()
  assert.equal(missing.naturalWidth, 600)
  pages.forEach(({ close }) => close())
  settle()
})

const check = (...blocks) => {
  const email = moduleAsEmail({
    version: 1,
    id: "test",
    name: "Test",
    content: { type: "container", blocks },
  })
  return checkEmail(email, "Test", "https://sendbox.test")
}

test("links that lead nowhere are found where they are", () => {
  const good = "https://own.test/a"
  const { links } = check(
    { type: "button", text: "A", link: "#" },
    {
      type: "text",
      text: [
        "One\ntwo ",
        { text: "good", link: good },
        { text: "bad", link: "own.test" },
      ],
    },
    {
      type: "menu",
      items: [
        { text: "Home", link: "https://example.com/shop" },
        { text: "Us", link: good },
      ],
    },
    { type: "social", networks: [{ network: "x", link: "" }] },
    {
      type: "html",
      html: '<a href="https://own.test/?a=1&amp;b=2">x</a><a href="#">y</a>',
    },
    { type: "button", text: "B", link: "https://example.company" },
    { type: "image", src: "/email/a.png", alt: "A" }
  )
  assert.equal(links.all, 9)
  assert.deepEqual([links.empty, links.example], [4, 1])
  const found = links.nowhere.map(({ part, tag, letters }) => [
    part.split(".").at(-1),
    tag?.name ?? (letters ? [letters.from, letters.to] : "all"),
    tag?.at,
  ])
  assert.deepEqual(found, [
    ["0", "table", 0],
    ["1", [11, 14], undefined],
    ["2", [0, 4], undefined],
    ["3", "all", undefined],
    ["4", "a", 1],
  ])
})

/** Where something was found: which block, and what in it */
const where = (spots) =>
  spots.map(({ part, tag, letters }) => [
    Number(part.split(".").at(-1)),
    tag ? `${tag.name} ${tag.at}` : letters ? `${letters.from}-${letters.to}` : "all",
  ])

test("a picture that is a link needs a description, and no other", () => {
  const link = "https://own.test/shop"
  const { pictures, samples } = check(
    { type: "image", src: "/files/a.png", alt: "A" },
    { type: "image", src: "/files/b.png", alt: "" },
    { type: "image", src: "/files/c.png", alt: " ", link },
    { type: "image", src: "/files/d.png", alt: "To the shop", link },
    {
      type: "html",
      html: `<img src="/files/a.png"><a href="${link}"><img src="/files/b.png"></a>
        <a href="${link}"><img src="/files/c.png"> Shop</a>`,
    }
  )
  assert.equal(pictures.all, 3)
  assert.deepEqual(where(pictures.without), [
    [2, "img 0"],
    [4, "img 1"],
  ])
  assert.deepEqual(samples.spots, [])
})

test("an unsubscribe link is found wherever it is", () => {
  const own = "https://own.test/a"
  const end = (...blocks) => check(...blocks).unsubscribe
  assert.equal(end({ type: "text", text: "Hello" }), "missing")
  // The word alone is no link.
  assert.equal(end({ type: "text", text: "Unsubscribe" }), "missing")
  assert.equal(end({ type: "button", text: "Subscribe", link: own }), "missing")
  for (const words of [
    "Unsubscribe",
    "Se désabonner",
    "Me désinscrire",
    "DÉSINSCRIPTION",
  ]) {
    assert.equal(
      end({ type: "text", text: [{ text: words, link: own }] }),
      "works",
      words
    )
  }
  const address = "https://own.test/unsubscribe?id=1"
  assert.equal(end({ type: "text", text: [{ text: "here", link: address }] }), "works")
  assert.equal(
    end({ type: "menu", items: [{ text: "Unsubscribe", link: own }] }),
    "works"
  )
  assert.equal(
    end({ type: "html", html: `<a href="${own}">Se d&#233;sabonner</a>` }),
    "works"
  )
  assert.equal(
    end({ type: "image", src: "/files/a.png", alt: "Unsubscribe", link: own }),
    "works"
  )
  // One that leads nowhere is there, so only the links have something to say.
  const nowhere = {
    type: "text",
    text: [{ text: "Unsubscribe", link: "https://example.com" }],
  }
  assert.equal(end(nowhere), "nowhere")
  assert.equal(check(nowhere).links.nowhere.length, 1)
  assert.equal(
    end(nowhere, { type: "button", text: "Unsubscribe", link: own }),
    "works"
  )
})

test("what is left of the sample is found where it is", () => {
  const { samples } = check(
    { type: "image", src: "/email/modules/logo-dark.png", alt: "Your logo" },
    { type: "image", src: "/files/a.png", alt: "Your logo" },
    { type: "image", src: "", alt: "" },
    { type: "text", text: "Hi\n123 Market Street, Floor 1\nYour City, 94102" },
    { type: "text", text: ["ONE sentence about your ", "company and  what it does."] },
    { type: "button", text: "Button", link: "https://own.test" },
    {
      type: "social",
      networks: [
        { network: "x", link: "https://x.com/own" },
        { network: "facebook", link: "https://facebook.com" },
      ],
    },
    {
      type: "html",
      html: '<b>Order</b> 10482 <img src="https://a.test/email/modules/mark-tile.png">',
    }
  )
  assert.deepEqual(where(samples.spots), [
    [0, "img 0"],
    [1, "img 0"],
    [2, "all"],
    [3, "2-44"],
    [4, "0-49"],
    [5, "table 0"],
    [6, "img 1"],
    [7, "img 0"],
    [7, "0-11"],
  ])
  assert.deepEqual(samples.kinds, [
    "logo",
    "empty",
    "address",
    "company",
    "button",
    "social",
    "order",
  ])
})

test("every sample text is in our ready-made emails", () => {
  const texts = readyMade.flatMap((ready) =>
    readyMadeAsEmail(ready).stripes.flatMap(({ structures }) =>
      structures.flatMap(({ containers }) =>
        containers.flatMap(({ blocks }) =>
          blocks
            .filter(({ type }) => type === "text")
            .map(({ text }) =>
              [text].flat().reduce((all, part) => all + (part.text ?? part), "")
            )
        )
      )
    )
  )
  for (const [sample, phrases] of Object.entries(samplePhrases)) {
    for (const phrase of phrases) {
      const words = phrase.replace(/\s+/g, " ")
      assert.ok(
        texts.some((text) => text.replace(/\s+/g, " ").includes(words)),
        phrase
      )
      assert.equal(samplesIn(phrase)[0]?.sample, sample, phrase)
    }
  }
})

test("a good email is never accused", () => {
  const own = "https://own.test"
  const good = check(
    { type: "image", src: "/files/logo-dark.png", alt: "Norden", link: own },
    // Ours, but it fits for anybody.
    { type: "image", src: "/email/modules/plant.png", alt: "" },
    {
      type: "text",
      text: [
        "Put your logo on a mug. Your company, your city, your rules: one sentence about your company is enough.\n",
        "Order 104820 and order 1048 are on their way to 123 Market Street and 1123 Market Street, Floor 12.\n",
        "Alex Morgan and Jamie Lee say hello. Use code GLOW15. Press the button. ",
        { text: "See our examples", link: "https://example.company/a" },
        { text: "More", link: "https://own.test/?next=https://example.com" },
      ],
    },
    { type: "button", text: "Button up", link: "https://notexample.com" },
    {
      type: "menu",
      items: [
        { text: "Call", link: "tel:+15550100" },
        { text: "Write", link: "mailto:hello@own.test" },
      ],
    },
    {
      type: "social",
      networks: [
        { network: "facebook", link: "https://www.facebook.com/own" },
        { network: "x", link: "https://x.com/own" },
      ],
    },
    { type: "divider", color: "#dddddd" },
    { type: "spacer", height: 20 },
    { type: "html", html: `<p>Your logo</p><a href="${own}/unsubscribe">Stop</a>` }
  )
  assert.deepEqual(good.links.nowhere, [])
  assert.deepEqual(good.pictures.without, [])
  assert.deepEqual(good.samples, { spots: [], kinds: [] })
  assert.equal(good.unsubscribe, "works")
  assert.equal(good.size.isLong, false)
  assert.ok(check({ type: "text", text: "a".repeat(110_000) }).size.isLong)
})

test("in ready-made emails all links are examples, and every full one can be left", () => {
  for (const ready of readyMade) {
    const { links, unsubscribe, size, pictures } = checkEmail(
      readyMadeAsEmail(ready),
      ready.name,
      "https://a.test"
    )
    assert.equal(links.empty, 0, ready.id)
    assert.equal(links.example, links.all, ready.id)
    assert.deepEqual(pictures.without, [], ready.id)
    assert.equal(size.isLong, false, ready.id)
    if (ready.category === "full") assert.equal(unsubscribe, "nowhere", ready.id)
  }
})
