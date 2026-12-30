"use client"

import { type ReactNode, useEffect, useRef } from "react"

import { useNames } from "./art"
import "./moduleStory.css"
import { playModuleStory } from "./playModuleStory"
import { Reader } from "./readerBanner"
import {
  BLUE,
  BlueBanner,
  HEADER,
  HeaderModule,
  LETTER,
  Letter,
  LetterModule,
  TEXT,
  banners,
  headers,
  texts,
} from "./storyModules"
import { Art, Box, LOGO, Logo, Sign, type SignName, T } from "./storyParts"

/**
 * The moving demo of the builder: a hand opens the modules, drags a header, a
 * banner and a text into an empty email, and closes them again. Drawn for
 * SENDBOX on a grid of 585 x 443; moduleStory.css scales it to its box and
 * playModuleStory.ts moves every part that has a name.
 */

type Rect = [x: number, y: number, w: number, h: number]

function Layer({
  name,
  at: [x, y, w, h],
  start,
  end = start === "hidden" ? "hidden" : "shown",
  origin,
  className = "",
  children,
}: {
  name?: string
  at: Rect
  /** How it is in the first moment, and in the still for people without motion. */
  start?: "hidden"
  end?: "shown" | "hidden"
  origin?: string
  className?: string
  children?: ReactNode
}) {
  return (
    <div
      data-part={name}
      data-start={start}
      data-end={end}
      className={`storyLayer ${className}`}
      style={{ left: x, top: y, width: w, height: h, transformOrigin: origin }}
    >
      {children}
    </div>
  )
}

/* ---------- The strip with the tools ---------- */

const tools: SignName[] = [
  "picture",
  "text",
  "button",
  "space",
  "share",
  "menu",
  "code",
  "car",
  "video",
  "timer",
  "slides",
]

const Strip = () => (
  <Art at={[10, 18, 48, 412]}>
    <Box at={[15.3, 23.5, 37, 36.8]} r={6} fill="var(--s-button)" />
    {[30.7, 33.4, 36.1].map((x) => (
      <path
        key={x}
        d={`M${x} 26.300V27.300M${x} 28.700V29.7`}
        stroke="var(--s-soft)"
        strokeWidth="1"
      />
    ))}
    <Sign name="modules" x={33.8} y={41.6} size={14} weight={1.1} />
    <Box at={[15.3, 67.8, 37, 355.8]} r={6} fill="var(--s-strip)" />
    {tools.map((tool, i) => (
      <g key={tool}>
        <rect
          x="21"
          y={73 + i * 31.92}
          width="25.5"
          height="25.5"
          rx="4.5"
          fill="var(--s-button)"
          stroke="var(--s-button-edge)"
          strokeWidth="0.8"
        />
        <Sign name={tool} x={33.7} y={85.7 + i * 31.92} size={13} />
      </g>
    ))}
  </Art>
)

/* ---------- The panel ---------- */

const PANEL: Rect = [15.6, 23.4, 186.4, 399.8]
const rows: [name: string, width: number][] = [
  ["Headers, menus and opening lines", 112.5],
  ["Lists", 14.6],
  ["Footers and contacts", 61],
  ["Stories, Articles and Letters", 93],
  ["Banners", 25],
  ["Dividers", 25],
  ["Prices, side by side offers", 80.5],
  ["Reviews", 25.5],
  ["Signatures", 33],
  ["Product cards", 44.5],
  ["Product orders", 47],
  ["Numbers and charts", 59],
  ["Discounts and sales", 62.5],
  ["Questions, votes and forms", 85.5],
  ["Little games", 42],
  ["Countdown clocks", 58.5],
  ["Without a group", 45.5],
]
const Rule = ({ y }: { y: number }) => (
  <path d={`M15.6 ${y}H202`} stroke="var(--s-rule)" strokeWidth="1" />
)
const Row = ({
  y,
  x,
  w,
  children,
}: {
  y: number
  x: number
  w: number
  children: string
}) => (
  <>
    <T x={x} y={y + 2.4} w={w} size={6.8} weight={330} color="var(--s-row)">
      {children}
    </T>
    <Sign name="chevron" x={189.2} y={y} size={5.4} weight={2} />
  </>
)

/** What is always there: the cross, the choice of a library, the search. */
const PanelTop = () => (
  <Art at={PANEL}>
    <Sign name="close" x={29} y={36.7} size={6.4} weight={1.8} />
    <Box at={[44, 33, 147.7, 15.8]} r={3.6} fill="var(--s-raised)" />
    <Sign name="modules" x={55.4} y={40.5} size={9.6} weight={1.2} />
    <T x={62.6} y={43.2} w={45.6} size={6.4} weight={340} color="var(--s-icon)">
      General modules
    </T>
    <Sign name="down" x={184} y={41.2} size={6.4} weight={1.8} />
    <Box at={[24, 57.4, 160, 17]} r={4} fill="var(--s-field)" />
    <T x={29} y={68.3} w={92} size={6.4} weight={350} color="var(--s-soft)">
      Search by the name or by a #tag
    </T>
    <Box at={[176, 58, 15.8, 15.6]} r={4} fill="var(--s-raised)" />
    <Sign name="sliders" x={184} y={65.7} size={9} weight={1.3} />
  </Art>
)

const List = () => (
  <Art at={PANEL}>
    <Rule y={82} />
    <Row x={25.5} y={95.3} w={75}>
      Modules of the team
    </Row>
    <Row x={25.5} y={112.3} w={57.5}>
      My own modules
    </Row>
    <Rule y={125.3} />
    {rows.map(([name, w], i) => (
      <Row key={name} x={24.6} y={139.4 + i * 16.9} w={w}>
        {name}
      </Row>
    ))}
  </Art>
)

function Page({
  turn,
  row,
  modules,
}: {
  turn: number
  row: number
  modules: { at: Rect; art: ReactNode }[]
}) {
  const [title, w] = rows[row]
  return (
    <Layer name={`page${turn}`} at={[0, 0, ...full]} start="hidden">
      <Art at={PANEL}>
        <Sign name="back" x={27.8} y={87.4} size={6.2} weight={1.9} />
        <T x={36.7} y={89.7} w={w} size={6.8} weight={330} color="var(--s-row)">
          {title}
        </T>
        <Box at={[166.6, 81, 26.2, 15]} r={4.4} fill="var(--s-raised)" />
        <Sign name="view" x={176.4} y={88.5} size={9} weight={1.2} />
        <Sign name="down" x={185.6} y={88.7} size={6} weight={1.9} />
        <Rule y={102.4} />
      </Art>
      {modules.map(({ at: [x, y, w, h], art }, i) => (
        <Layer
          key={y}
          name={`module-${turn}-${i}`}
          at={[x - PANEL[0], y - PANEL[1], w, h]}
        >
          {art}
        </Layer>
      ))}
    </Layer>
  )
}
const full: [number, number] = [PANEL[2], PANEL[3]]

/* ---------- The email. Its numbers are those of the open panel. ---------- */

const EMAIL: Rect = [222, 24.6, 343.2, 398.4]
const inEmail = ([x, y, w, h]: Rect): Rect => [
  x - EMAIL[0],
  y - EMAIL[1],
  w,
  h,
]

/** One area, or two halves, at its first place. */
function Area({ n, y, halves }: { n: number; y: number; halves?: boolean }) {
  const boxes = halves
    ? [
        [242.3, 142.8],
        [401.3, 142.8],
      ]
    : [[242.3, 301.6]]
  const place: Rect = [240, y - 2, 306, 80]
  return (
    <Layer name={`area${n}`} at={inEmail(place)} end="hidden">
      <Art at={place}>
        {boxes.map(([x, w]) => (
          <rect
            key={x}
            x={x}
            y={y}
            width={w}
            height="75.3"
            rx="4"
            fill="var(--s-area)"
            stroke="var(--s-area-line)"
            strokeWidth="1"
            strokeDasharray="1 1"
          />
        ))}
      </Art>
      <Layer name={`words${n}`} at={[0, 0, place[2], place[3]]}>
        <Art at={place}>
          {boxes.map(([x, w]) => (
            <text
              key={x}
              x={x + w / 2 - 33.7}
              y={y + 41.2}
              fontSize="9.8"
              fontWeight="600"
              fill="var(--s-area-ink)"
              textLength="66.6"
            >
              DROP HERE
            </text>
          ))}
        </Art>
      </Layer>
    </Layer>
  )
}

const TOP: Rect = [240, 38, 305, 22]
const PICTURE: Rect = [240, 68.2, 305, 170.6]

/* ---------- The hand ---------- */

const handLook = {
  fill: "#fff",
  stroke: "#111",
  strokeWidth: 1.3,
  strokeLinejoin: "round",
  strokeLinecap: "round",
} as const

const Hand = () => (
  <Layer name="hand" at={[0, 0, 1, 1]} start="hidden" origin="0 0">
    <Layer name="point" at={[-6.3, -2.6, 18.7, 21.6]}>
      <Art at={[0, 0, 26, 30]} size={[18.7, 21.6]}>
        <path
          {...handLook}
          d="M6.5 4.300C6.5 1.2 11 1.2 11 4.300V11.200C11.4 9.2 14.9 9.3 15 11.700C15.7 10 18.8 10.3 18.9 12.700C19.7 11.3 22.5 11.7 22.5 14.200V18.500C22.5 24.5 19.5 27.5 14.5 27.500C10 27.5 8 25.5 6 22.500L2.3 17C.7 14.6 3.7 12.5 5.4 14.500L6.5 15.800Z"
        />
        <path
          {...handLook}
          fill="none"
          d="M11 11V15M15 11.700V15.200M18.9 12.700V15.6"
        />
      </Art>
    </Layer>
    <Layer name="hold" at={[-6, -6.2, 18.7, 18.7]} start="hidden">
      <Art at={[0, 0, 26, 26]} size={[18.7, 18.7]}>
        <path
          {...handLook}
          d="M5.5 8.500C5.5 5.3 9 5.3 9.7 7.200C10 4.7 13.7 4.7 14 7C14.6 5 18 5.3 18.2 7.700C19.2 6.2 22.3 6.7 22.3 9.500V14.500C22.3 20.5 19.3 23.5 14.3 23.500C8.5 23.5 5 20.5 4 15.500C3.4 12.8 3.3 11 5.5 10.800Z"
        />
        <path
          {...handLook}
          fill="none"
          d="M9.7 7.200V14M14 7V14M18.2 7.700V14M5.5 10.800V14"
        />
      </Art>
    </Layer>
  </Layer>
)

export function ModuleStory({ className }: { className?: string }) {
  const stage = useRef<HTMLDivElement>(null)
  useEffect(() => playModuleStory(stage.current!), [])
  const names = useNames()
  const reader = names.name("reader")

  return (
    <div
      role="img"
      aria-label="Ready-made modules are dragged into an empty email until it is finished"
      className={`story ${className ?? ""}`}
    >
      {/* The picture of the banner, drawn once and shown in three places */}
      <svg width="0" height="0" className="storyLayer" aria-hidden>
        <Reader names={names} id={reader} />
      </svg>
      <div ref={stage} data-story className="storyStage" aria-hidden>
        <Layer name="strip" at={[10, 18, 48, 412]}>
          <Strip />
        </Layer>

        <Layer name="email" at={[137, ...EMAIL.slice(1)] as Rect}>
          <div className="storySheet" data-email />
          <Area n={4} y={320.5} />
          <Area n={3} y={230.3} halves />
          <Area n={2} y={140.2} />
          <Area n={1} y={49.9} />
          <Layer name="done1" at={inEmail(TOP)} start="hidden" end="shown">
            <Art at={TOP}>
              <Logo x={243} y={52.4} w={61} />
              <T x={543} y={48.8} w={42} size={5.2} color={LOGO} end>
                +1 555 010 0142
              </T>
              <T x={543} y={55} w={59} size={5.2} color={LOGO} end>
                HELLO@EXAMPLE.COM
              </T>
            </Art>
          </Layer>
          <Layer
            name="done2"
            at={inEmail(PICTURE)}
            start="hidden"
            end="shown"
            origin="50% 17%"
          >
            <BlueBanner of={reader} size={[305, 170.6]} />
          </Layer>
          <Layer name="done3" at={inEmail(LETTER)} start="hidden" end="shown">
            <Art at={LETTER}>
              <Letter />
            </Art>
          </Layer>
        </Layer>

        <Layer name="panel" at={PANEL} start="hidden" origin="0 0">
          <div className="storySheet" />
          <PanelTop />
          <Layer name="list" at={[0, 0, ...full]}>
            <Layer name="hover" at={[4, 63.4, 178.4, 17]} start="hidden">
              <Art at={[0, 0, 178.4, 17]}>
                <Box at={[0, 0, 178.4, 17]} r={4} fill="var(--s-hover)" />
              </Art>
            </Layer>
            <List />
          </Layer>
          <Page turn={1} row={0} modules={headers} />
          <Page turn={2} row={4} modules={banners(reader)} />
          <Page turn={3} row={3} modules={texts} />
        </Layer>

        <Layer name="ghost1" at={HEADER} start="hidden" className="storyGhost">
          <HeaderModule />
        </Layer>
        <Layer name="ghost2" at={BLUE} start="hidden" className="storyGhost">
          <BlueBanner of={reader} />
        </Layer>
        <Layer name="ghost3" at={TEXT} start="hidden" className="storyGhost">
          <LetterModule />
        </Layer>
        <Hand />
      </div>
    </div>
  )
}
