"use client"

import { useState } from "react"

import {
  AlignHorizontallyIcon,
  AlignTopIcon,
  MouseSquareIcon,
  TextalignCenterIcon,
  TextalignLeftIcon,
  TextalignRightIcon,
} from "@/components/icons/iconsaxLinear"
import { changePart, chooseColumns, rowOf, sectionOf } from "@/lib/editor/change"
import { groundAt } from "@/lib/editor/colors"
import { kindLook } from "@/lib/editor/likeTheRest"
import {
  buttonSizes,
  changeLookTo,
  colorOfLook,
  colorOfSocial,
  hasOnlyWords,
  insideFor,
  makeSocialLook,
  nameOfLook,
  nameOfSocialLook,
  shownLook,
  sizeOfButton,
  socialSizes,
  wholeLook,
  withColor,
} from "@/lib/editor/looks"
import {
  followPage,
  isByHand,
  markByHand,
  unmarkByHand,
  usualColor,
} from "@/lib/editor/pageLook"
import {
  isSection,
  type Part,
  partAt,
  type Path,
  pathText,
  type Section,
} from "@/lib/editor/parts"
import {
  mostBeside,
  sectionSettings,
  setBackground,
  setColumns,
  setRadius,
  setSpace,
} from "@/lib/editor/section"
import { asLink, youtubeId } from "@/lib/editor/videoLink"
import type {
  Block,
  ButtonBlock,
  ButtonLook,
  Font,
  Structure,
  TextBlock,
} from "@/lib/email/model"
import { roomInColumn, sides } from "@/lib/email/render"
import { videoPicture } from "@/lib/pictures"

import { ColumnShapes } from "./columnShapes"
import { editorCopy } from "./editorCopy"
import { Choice, Chooser, ShowOn, Switch } from "./fields/choices"
import { ColorRow } from "./fields/colorField"
import { MenuItems, NetworkItems } from "./fields/items"
import { ButtonLooks, SocialLooks } from "./fields/looks"
import { Sides, Stepper } from "./fields/numbers"
import { getPicture, PictureField } from "./fields/pictureField"
import { Fold, GroupEnd, Row, TallRow, Wedge } from "./fields/rows"
import { LinesField, LinkField, WordsField } from "./fields/words"
import { PartButtons } from "./partButtons"
import type { Editor } from "./useEditor"

const { did, controls: copy } = editorCopy

/** Changes this close to each other, at the same setting, are one step. In ms. */
const oneStep = 1200

type BlockOf<Type extends Block["type"]> = Extract<Block, { type: Type }>

type Props<Type extends Block["type"]> = {
  block: BlockOf<Type>
  path: Path
  editor: Editor
  /**
   * Changes settings of this block. `name` is what the history says. With a `key`,
   * several changes in a row are one step.
   */
  set: (
    name: string,
    settings: Partial<Omit<BlockOf<Type>, "type">>,
    key?: string,
    within?: number
  ) => void
}

/** What can be changed about the selected part */
export function Controls({ editor }: { editor: Editor }) {
  const { email, selected } = editor
  const part = selected && partAt(email, selected)
  if (!part) {
    return (
      <div className="set-nothing flex flex-col items-center gap-1 px-7.5 pt-30 text-center text-muted-foreground">
        <MouseSquareIcon className="mb-2.5 size-8.5 text-icon" />
        <p className="text-base/6 text-ink">{copy.nothing}</p>
        <p>{copy.nothingText}</p>
      </div>
    )
  }
  // An empty column belongs to its section, and so do its settings.
  const own = part.type === "container" ? sectionOf(selected) : selected
  const shown = partAt(email, own)!
  const name = editorCopy.nameOf(shown)
  return (
    <div className="set-rows divide-y divide-part">
      {!isSection(shown) && (
        <nav
          aria-label={copy.way}
          className="set-cell set-way flex h-10 items-center gap-1 px-4.5 text-[13px]/5 text-ink"
        >
          <button
            type="button"
            onClick={() => editor.select(sectionOf(own))}
            className="cursor-pointer rounded-md text-muted-foreground underline-offset-3 outline-ring hover:text-ink hover:underline focus-visible:outline-2"
          >
            {editorCopy.parts.stripe}
          </button>
          <Wedge className="size-3.5 rotate-180" />
          <span aria-current="true">{name}</span>
        </nav>
      )}
      <div className="set-row set-title flex h-13 items-center gap-0.5 pr-3 pl-4.5">
        <h2 className="set-name flex-1 truncate text-[17px]/6 text-ink">{name}</h2>
        <PartButtons editor={editor} path={own} />
      </div>
      <GroupEnd />
      {isSection(shown) ? (
        <SectionControls
          key={pathText(own)}
          editor={editor}
          path={own}
          section={shown}
        />
      ) : (
        <BlockControls
          key={pathText(own)}
          editor={editor}
          path={own}
          block={shown as Block}
        />
      )}
    </div>
  )
}

function BlockControls({
  editor,
  path,
  block,
}: {
  editor: Editor
  path: Path
  block: Block
}) {
  const [folded, setFolded] = useState<Record<string, boolean>>({})
  const set = (name: string, settings: object, key?: string, within = oneStep) =>
    editor.change(
      name,
      (email) => changePart<Part>(email, path, settings),
      key ? { key: `${key} ${pathText(path)}`, within } : undefined
    )
  // Each one gets the kind of block that it is about.
  const Own = kinds[block.type] as React.ComponentType<Props<Block["type"]>>
  return (
    <>
      <Own block={block} path={path} editor={editor} set={set} />
      <GroupEnd />
      <ShowOn value={block.showOn} onChange={(showOn) => set(did.showOn, { showOn })} />
      {block.type === "button" && (
        <Fold
          label={copy.letters}
          open={!!folded.letters}
          onOpen={(letters) => setFolded({ ...folded, letters })}
        >
          <ButtonLetters block={block} path={path} editor={editor} set={set} />
        </Fold>
      )}
      {block.type !== "spacer" && (
        <Fold
          label={copy.space}
          open={!!folded.space}
          onOpen={(space) => setFolded({ ...folded, space })}
        >
          <Sides
            label={copy.space}
            value={block.padding}
            onChange={(padding, side) => set(did.space, { padding }, `padding ${side}`)}
          />
        </Fold>
      )}
    </>
  )
}

const kinds: { [Type in Block["type"]]: React.ComponentType<Props<Type>> } = {
  text: TextControls,
  button: ButtonControls,
  image: ImageControls,
  video: VideoControls,
  social: SocialControls,
  menu: MenuControls,
  spacer: SpacerControls,
  divider: DividerControls,
  html: HtmlControls,
}

/* ---------- Rows that several blocks have ---------- */

const fonts = (["sans", "serif", "mono"] as const).map((value) => ({
  value,
  name: copy.fonts[value],
}))

export function FontRow({
  value,
  onBack,
  onChange,
}: {
  value: Font
  onBack?: () => void
  onChange: (font: Font) => void
}) {
  return (
    <Row label={copy.letters} onBack={onBack}>
      <Chooser label={copy.letters} options={fonts} value={value} onChange={onChange} />
    </Row>
  )
}

/** The letters of one block, and the way back to those of the email */
function OwnFont({
  block,
  editor: { email },
  set,
}: Props<"text"> | Props<"menu"> | Props<"button">) {
  const change = set as Props<"text">["set"]
  const marks = block as TextBlock
  return (
    <FontRow
      value={block.font ?? email.style?.font ?? "sans"}
      onBack={
        isByHand(block, "font")
          ? () =>
              change(did.letters, {
                ...followPage(email, "font"),
                byHand: unmarkByHand(marks, "font"),
              })
          : undefined
      }
      onChange={(font) =>
        change(did.letters, { font, byHand: markByHand(marks, "font") })
      }
    />
  )
}

function OwnColor({ block, editor: { email }, set }: Props<"text"> | Props<"menu">) {
  const change = set as Props<"text">["set"]
  const marks = block as TextBlock
  return (
    <ColorRow
      label={copy.color}
      value={block.color ?? email.style?.color ?? usualColor}
      onBack={
        isByHand(block, "color")
          ? () =>
              change(did.color, {
                ...followPage(email, "color"),
                byHand: unmarkByHand(marks, "color"),
              })
          : undefined
      }
      onChange={(color, stroke) =>
        change(
          did.color,
          { color, byHand: markByHand(marks, "color") },
          stroke,
          Infinity
        )
      }
    />
  )
}

const aligns = [
  { value: "left", name: copy.aligns.left, Icon: TextalignLeftIcon },
  { value: "center", name: copy.aligns.center, Icon: TextalignCenterIcon },
  { value: "right", name: copy.aligns.right, Icon: TextalignRightIcon },
] as const

function Align({
  value = "left",
  onChange,
}: {
  value?: "left" | "center" | "right"
  onChange: (align: "left" | "center" | "right") => void
}) {
  return (
    <Row label={copy.align}>
      <Choice
        label={copy.align}
        options={aligns}
        value={value}
        onChange={(align) => onChange(align)}
      />
    </Row>
  )
}

const cornerNames = ["square", "soft", "round"] as const

/** `sizes` are how round each of them is, in px. */
function Corners({
  radius = 0,
  sizes,
  onChange,
}: {
  radius?: number
  sizes: readonly [0, number, number]
  onChange: (radius: number) => void
}) {
  const nearest = !radius ? 0 : radius > (sizes[1] + Math.min(sizes[2], 24)) / 2 ? 2 : 1
  return (
    <Row label={copy.corners}>
      <Choice
        label={copy.corners}
        options={cornerNames.map((name, at) => ({
          value: at,
          name: copy.cornersOf[name],
        }))}
        value={nearest}
        onChange={(at) => onChange(sizes[at])}
      />
    </Row>
  )
}

const small = ["S", "M", "L"].map((name, value) => ({ name, value }))

function SmallMediumLarge({
  value,
  onChange,
}: {
  value: number
  onChange: (at: number) => void
}) {
  return (
    <Row label={copy.size}>
      <Choice label={copy.size} options={small} value={value} onChange={onChange} />
    </Row>
  )
}

/** How wide a picture or line is. As wide as possible is no number of its own. */
function Width({
  block,
  path,
  editor,
  set,
}: Props<"image"> | Props<"video"> | Props<"divider">) {
  const row = partAt(editor.email, rowOf(path)) as Structure
  const [, right, , left] = sides(block.padding)
  const most = Math.max(roomInColumn(row, path[2]) - left - right, 1)
  const value = Math.min(block.width || most, most)
  return (
    <Row label={copy.width}>
      <Stepper
        label={copy.width}
        value={value}
        min={Math.min(10, most)}
        max={most}
        step={10}
        onChange={(width) =>
          (set as Props<"image">["set"])(
            did.width,
            { width: width >= most ? undefined : width },
            "width"
          )
        }
      />
    </Row>
  )
}

/* ---------- Each kind of block ---------- */

const levelNames = [
  { value: "heading1", name: copy.kinds.heading1 },
  { value: "heading2", name: copy.kinds.heading2 },
  { value: "heading3", name: copy.kinds.heading3 },
  { value: "text", name: copy.kinds.text },
] as const

const quickSizes = [14, 16, 20, 28, 36, 48, 60].map((value) => ({
  value,
  name: String(value),
}))

const hasLink = ({ text }: TextBlock) =>
  typeof text !== "string" && text.some((part) => typeof part !== "string" && part.link)

function TextControls(props: Props<"text">) {
  const { block, editor, set } = props
  const { email } = editor
  const { style } = email
  const size = block.size ?? 15
  const setSize = (size: number) => set(did.size, { size }, "size")
  return (
    <>
      <Row label={copy.kind}>
        <Chooser<(typeof levelNames)[number]["value"]>
          label={copy.kind}
          options={levelNames}
          value={block.level ?? "text"}
          onChange={(kind) => {
            const level = kind === "text" ? undefined : kind
            // It takes the size of the others of its kind too, or nobody would see it.
            set(did.kind, { level, ...kindLook(email, level) })
          }}
        />
      </Row>
      <OwnFont {...props} />
      <Row label={copy.weight}>
        <Choice
          label={copy.weight}
          options={weights}
          value={!!block.bold}
          onChange={(bold) => set(did.look, { bold: bold || undefined })}
        />
      </Row>
      <div className="set-stack px-4.5 pt-1.25 pb-3.25">
        <div className="set-row flex min-h-9.5 items-center justify-between">
          <span className="set-name">{copy.size}</span>
          <Stepper
            label={copy.size}
            value={size}
            min={8}
            max={120}
            onChange={setSize}
          />
        </div>
        <div className="set-wide mt-2">
          <Choice
            wide
            label={copy.quickSizes}
            options={quickSizes}
            value={size}
            onChange={setSize}
          />
        </div>
      </div>
      <GroupEnd />
      <OwnColor {...props} />
      {hasLink(block) && (
        <ColorRow
          label={copy.linkColor}
          value={
            block.linkColor ??
            style?.linkColor ??
            block.color ??
            style?.color ??
            usualColor
          }
          onBack={
            isByHand(block, "linkColor")
              ? () =>
                  set(did.color, {
                    ...followPage(email, "linkColor"),
                    byHand: unmarkByHand(block, "linkColor"),
                  })
              : undefined
          }
          onChange={(linkColor, stroke) =>
            set(
              did.color,
              { linkColor, byHand: markByHand(block, "linkColor") },
              stroke,
              Infinity
            )
          }
        />
      )}
      <Align value={block.align} onChange={(align) => set(did.align, { align })} />
      <Row label={copy.line}>
        <Stepper
          label={copy.line}
          value={block.line ?? (block.level ? 1.25 : 1.55)}
          min={0.8}
          max={3}
          step={0.05}
          unit="×"
          onChange={(line) => set(did.look, { line }, "line")}
        />
      </Row>
      <Row label={copy.spacing}>
        <Stepper
          label={copy.spacing}
          value={block.spacing ?? 0}
          min={-10}
          max={20}
          step={0.5}
          onChange={(spacing) =>
            set(did.look, { spacing: spacing || undefined }, "spacing")
          }
        />
      </Row>
    </>
  )
}

const weights = [
  { value: false, name: copy.weights.normal },
  { value: true, name: copy.weights.bold },
]

function ButtonControls({ block, path, editor, set }: Props<"button">) {
  const { email } = editor
  const look = shownLook(block, email.style)
  const ground = groundAt(email, path)
  /** All of the look becomes its own: a button takes none or all from the email. */
  const setLook = (
    name: string,
    next: ButtonLook,
    more?: Partial<ButtonBlock>,
    stroke?: string
  ) =>
    set(
      name,
      { ...wholeLook(next), ...more, byHand: markByHand(block, "look") },
      stroke,
      Infinity
    )
  return (
    <>
      <TallRow
        label={copy.look}
        onBack={
          isByHand(block, "look")
            ? () => {
                const back = followPage(email, "look")
                set(did.look, {
                  ...back,
                  inside: insideFor(shownLook(back, email.style), block.inside),
                  byHand: unmarkByHand(block, "look"),
                })
              }
            : undefined
        }
      >
        <ButtonLooks
          label={copy.look}
          look={look}
          ground={ground}
          onChange={(name) => {
            const next = changeLookTo(name, look, ground)
            setLook(did.look, next, { inside: insideFor(next, block.inside) })
          }}
        />
      </TallRow>
      <SmallMediumLarge
        value={sizeOfButton(block)}
        onChange={(at) => {
          const { size, inside } = buttonSizes[at]
          set(did.size, { size, inside: insideFor(look, inside) })
        }}
      />
      {!hasOnlyWords(look) && (
        <Corners
          radius={look.radius}
          sizes={[0, 6, 99]}
          onChange={(radius) =>
            setLook(did.corners, { ...look, radius: radius || undefined })
          }
        />
      )}
      <GroupEnd />
      <TallRow label={copy.words}>
        <WordsField
          label={copy.words}
          value={block.text}
          onChange={(text) => set(did.wrote, { text }, "text")}
        />
      </TallRow>
      <TallRow label={copy.link}>
        <LinkField
          label={copy.link}
          value={block.link}
          onChange={(link) => set(did.link, { link }, "link")}
        />
      </TallRow>
      <GroupEnd />
      <ColorRow
        label={copy.color}
        value={colorOfLook(look)}
        onChange={(color, stroke) =>
          setLook(did.color, withColor(look, color), {}, stroke)
        }
      />
      {!hasOnlyWords(look) && (
        <ColorRow
          label={copy.wordsColor}
          value={look.color ?? usualColor}
          onChange={(color, stroke) =>
            setLook(did.color, { ...look, color }, {}, stroke)
          }
        />
      )}
      <Align value={block.align} onChange={(align) => set(did.align, { align })} />
      {nameOfLook(look) !== "underlined" && (
        <Row label={copy.wide}>
          <Switch
            label={copy.wide}
            on={!!block.wide}
            onChange={(wide) => set(did.width, { wide: wide || undefined })}
          />
        </Row>
      )}
    </>
  )
}

function ButtonLetters(props: Props<"button">) {
  const { block, set } = props
  return (
    <>
      <OwnFont {...props} />
      <Row label={copy.wordsSize}>
        <Stepper
          label={copy.wordsSize}
          value={block.size ?? 15}
          min={8}
          max={60}
          onChange={(size) => set(did.size, { size }, "size")}
        />
      </Row>
      <Row label={copy.weight}>
        <Choice
          label={copy.weight}
          options={weights}
          value={block.bold !== false}
          onChange={(bold) => set(did.look, { bold })}
        />
      </Row>
    </>
  )
}

/** For people who can't see it, and while pictures are blocked */
function WhatItShows({ block, set }: Props<"image"> | Props<"video">) {
  return (
    <TallRow label={copy.alt} note={copy.altNote}>
      <LinesField
        label={copy.alt}
        value={block.alt}
        onChange={(text) =>
          (set as Props<"image">["set"])(
            did.alt,
            { alt: text.replace(/\s*\n\s*/g, " ") },
            "alt"
          )
        }
      />
    </TallRow>
  )
}

function PlacedPicture(props: Props<"image"> | Props<"video">) {
  const { block } = props
  const set = props.set as Props<"image">["set"]
  return (
    <>
      <GroupEnd />
      <Width {...props} />
      <Corners
        radius={block.radius}
        sizes={[0, 8, 24]}
        onChange={(radius) => set(did.corners, { radius: radius || undefined })}
      />
      <Align value={block.align} onChange={(align) => set(did.align, { align })} />
    </>
  )
}

/** Without a picture, there is nothing yet that the other settings could change. */
function ImageControls(props: Props<"image">) {
  const { block, path, editor, set } = props
  return (
    <>
      <TallRow label={copy.picture}>
        <PictureField editor={editor} path={path} block={block} />
      </TallRow>
      {!!block.src && (
        <>
          <WhatItShows {...props} />
          <TallRow label={copy.link}>
            <LinkField
              label={copy.link}
              value={block.link ?? ""}
              onChange={(link) => set(did.link, { link: link || undefined }, "link")}
            />
          </TallRow>
          <PlacedPicture {...props} />
        </>
      )}
    </>
  )
}

function VideoControls(props: Props<"video">) {
  const { block, path, editor, set } = props
  return (
    <>
      <TallRow label={copy.videoLink} note={copy.videoNote}>
        <LinkField
          label={copy.videoLink}
          value={block.link}
          read={asLink}
          onChange={(link) => {
            set(did.videoLink, { link }, "link")
            const id = youtubeId(link)
            if (id === youtubeId(block.link)) return
            // One that is on its way belongs to the link before.
            editor.stopWaiting(path)
            if (id) void getPicture(editor, path, videoPicture(id))
          }}
        />
      </TallRow>
      <TallRow label={copy.picture}>
        <PictureField editor={editor} path={path} block={block} />
      </TallRow>
      {!!block.src && (
        <>
          <WhatItShows {...props} />
          <PlacedPicture {...props} />
        </>
      )}
    </>
  )
}

function SocialControls({ block, path, editor, set }: Props<"social">) {
  const color = colorOfSocial(block)
  const size = block.size ?? 34
  return (
    <>
      <TallRow label={copy.look}>
        <SocialLooks
          label={copy.look}
          block={block}
          ground={groundAt(editor.email, path)}
          onChange={(name) => set(did.look, makeSocialLook(name, color))}
        />
      </TallRow>
      <TallRow label={copy.networks}>
        <NetworkItems
          list={block.networks}
          onChange={(networks, stroke) =>
            set(did.networks, { networks }, stroke ?? "networks")
          }
        />
      </TallRow>
      <GroupEnd />
      <SmallMediumLarge
        value={socialSizes.findIndex((each) => each === size)}
        onChange={(at) => set(did.size, { size: socialSizes[at] })}
      />
      {!block.ownColors && (
        <ColorRow
          label={copy.color}
          value={color}
          onChange={(color, stroke) =>
            set(
              did.color,
              makeSocialLook(nameOfSocialLook(block), color),
              stroke,
              Infinity
            )
          }
        />
      )}
      <Align value={block.align} onChange={(align) => set(did.align, { align })} />
    </>
  )
}

function MenuControls(props: Props<"menu">) {
  const { block, set } = props
  return (
    <>
      <TallRow label={copy.links}>
        <MenuItems
          list={block.items}
          onChange={(items, stroke) => set(did.menu, { items }, stroke ?? "items")}
        />
      </TallRow>
      <GroupEnd />
      <OwnFont {...props} />
      <Row label={copy.size}>
        <Stepper
          label={copy.size}
          value={block.size ?? 14}
          min={8}
          max={60}
          onChange={(size) => set(did.size, { size }, "size")}
        />
      </Row>
      <OwnColor {...props} />
      <Row label={copy.betweenLinks}>
        <Stepper
          label={copy.betweenLinks}
          value={block.gap ?? 24}
          step={2}
          onChange={(gap) => set(did.space, { gap }, "gap")}
        />
      </Row>
      <Align value={block.align} onChange={(align) => set(did.align, { align })} />
    </>
  )
}

const heights = [16, 32, 64]

function SpacerControls({ block, set }: Props<"spacer">) {
  return (
    <>
      <SmallMediumLarge
        value={heights.indexOf(block.height)}
        onChange={(at) => set(did.size, { height: heights[at] })}
      />
      <Row label={copy.height}>
        <Stepper
          label={copy.height}
          value={block.height}
          min={1}
          max={400}
          onChange={(height) => set(did.size, { height }, "height")}
        />
      </Row>
    </>
  )
}

function DividerControls(props: Props<"divider">) {
  const { block, set } = props
  return (
    <>
      <ColorRow
        label={copy.color}
        value={block.color}
        onChange={(color, stroke) => set(did.color, { color }, stroke, Infinity)}
      />
      <Row label={copy.thickness}>
        <Stepper
          label={copy.thickness}
          value={block.thickness ?? 1}
          min={1}
          max={40}
          onChange={(thickness) => set(did.size, { thickness }, "thickness")}
        />
      </Row>
      <Width {...props} />
      <Align value={block.align} onChange={(align) => set(did.align, { align })} />
    </>
  )
}

function HtmlControls({ block, set }: Props<"html">) {
  return (
    <TallRow label={copy.html} note={copy.htmlNote}>
      <LinesField
        code
        label={copy.html}
        value={block.html}
        onChange={(html) => set(did.html, { html }, "html")}
      />
    </TallRow>
  )
}

/* ---------- The section ---------- */

const starts = [
  { value: "top", name: copy.starts.top, Icon: AlignTopIcon },
  { value: "middle", name: copy.starts.middle, Icon: AlignHorizontallyIcon },
] as const

const onPhones = [
  { value: "stack", name: copy.onPhones.stack },
  { value: "keep", name: copy.onPhones.keep },
] as const

function SectionControls({
  editor,
  path,
  section,
}: {
  editor: Editor
  path: Path
  section: Section
}) {
  const now = sectionSettings(section)
  const change = (
    name: string,
    by: (section: Section) => Section,
    key?: string,
    within = oneStep
  ) =>
    editor.change(
      name,
      (email) => changePart<Section>(email, path, by(partAt(email, path) as Section)),
      key ? { key: `${key} ${pathText(path)}`, within } : undefined
    )
  const { columnsRow } = now
  const row = columnsRow === undefined ? undefined : [...path, columnsRow]
  return (
    <>
      {row && (
        <TallRow label={copy.columns}>
          <ColumnShapes
            containers={section.structures[columnsRow!].containers}
            onChoose={(shares) =>
              editor.change(did.columns, (email) => chooseColumns(email, row, shares))
            }
          />
        </TallRow>
      )}
      <ColorRow
        label={copy.background}
        value={now.background}
        onNone={() => change(did.color, (each) => setBackground(each))}
        onChange={(color, stroke) =>
          change(did.color, (each) => setBackground(each, color), stroke, Infinity)
        }
      />
      <GroupEnd />
      {(["above", "below", "beside"] as const).map((where) => (
        <Row key={where} label={copy.spaces[where]}>
          <Stepper
            label={copy.spaces[where]}
            value={now[where]}
            max={where === "beside" ? mostBeside : 200}
            onChange={(size) =>
              change(did.space, (each) => setSpace(each, where, size), where)
            }
          />
        </Row>
      ))}
      {now.between !== undefined && (
        <>
          <Row label={copy.between}>
            <Stepper
              label={copy.between}
              value={now.between}
              max={100}
              onChange={(gap) =>
                change(did.space, (each) => setColumns(each, { gap }), "gap")
              }
            />
          </Row>
          <Row label={copy.start}>
            <Choice
              label={copy.start}
              options={starts}
              value={now.align}
              onChange={(align) =>
                change(did.align, (each) => setColumns(each, { align }))
              }
            />
          </Row>
          <Row label={copy.onPhone}>
            <Choice
              label={copy.onPhone}
              options={onPhones}
              value={now.onPhone}
              onChange={(onPhone) =>
                change(did.phone, (each) => setColumns(each, { onPhone }))
              }
            />
          </Row>
        </>
      )}
      {now.radius !== undefined && (
        <Row label={copy.round}>
          <Stepper
            label={copy.round}
            value={now.radius}
            max={60}
            onChange={(radius) =>
              change(did.corners, (each) => setRadius(each, radius), "radius")
            }
          />
        </Row>
      )}
      <GroupEnd />
      <ShowOn
        value={section.showOn}
        onChange={(showOn) => change(did.showOn, (each) => ({ ...each, showOn }))}
      />
    </>
  )
}
