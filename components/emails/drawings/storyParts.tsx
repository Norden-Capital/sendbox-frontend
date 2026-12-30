import type { ReactNode } from "react"

/** What the demo of the builder is drawn with. All numbers are places on its 585 x 443 grid. */

export const INK = "var(--s-ink)"
export const LOGO = "var(--s-logo)"

/** A drawing that shows this part of the grid. */
export function Art({
  at: [x, y, w, h],
  size = [w, h],
  children,
}: {
  at: [x: number, y: number, w: number, h: number]
  size?: [number, number]
  children: ReactNode
}) {
  return (
    <svg width={size[0]} height={size[1]} viewBox={`${x} ${y} ${w} ${h}`}>
      {children}
    </svg>
  )
}

export function Box({
  at: [x, y, w, h],
  r = 0,
  fill,
}: {
  at: [x: number, y: number, w: number, h: number]
  r?: number
  fill: string
}) {
  return <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} />
}

/** A line of text. `w` is how wide it has to be, whatever the font. */
export function T({
  x,
  y,
  w,
  size,
  weight = 400,
  color = INK,
  middle,
  end,
  serif,
  children,
}: {
  x: number
  y: number
  w?: number
  size: number
  weight?: number
  color?: string
  middle?: boolean
  end?: boolean
  serif?: boolean
  children: string
}) {
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      fontWeight={weight}
      fill={color}
      textAnchor={middle ? "middle" : end ? "end" : undefined}
      textLength={w}
      lengthAdjust={w ? "spacingAndGlyphs" : undefined}
      data-serif={serif || undefined}
    >
      {children}
    </text>
  )
}

/** The wide, heavy word that stands for the logo. x is its left end, y its line. */
export function Logo({
  x,
  y,
  w,
  color = LOGO,
  thin,
}: {
  x: number
  y: number
  w: number
  color?: string
  thin?: boolean
}) {
  return (
    <text
      x={x}
      y={y}
      fontSize={w * 0.186}
      fontWeight={thin ? 850 : 900}
      fill={color}
      stroke={thin ? undefined : color}
      strokeWidth={w * 0.007}
      textLength={w}
      lengthAdjust="spacingAndGlyphs"
    >
      Your logo
    </text>
  )
}

const lines = {
  /** a picture in a frame */
  picture: "M1 2.200H11V9.800H1ZM3 8L5.2 5.600L6.9 7.200L8.2 6L9.4 7.4",
  button: "M2.6 3.500H9.400A1.6 1.6 0 0 1 11 5.100V6.900A1.6 1.6 0 0 1 9.4 8.500H2.600A1.6 1.6 0 0 1 1 6.900V5.100A1.6 1.6 0 0 1 2.6 3.500ZM3.6 6H8.4",
  space: "M2.3 4.800H9.700A1 1 0 0 1 9.7 7.200H2.300A1 1 0 0 1 2.3 4.800ZM6 3.600V.7M4.7 1.900L6 .6L7.3 1.900M6 8.400V11.300M4.7 10.100L6 11.400L7.3 10.1",
  share: "M4.2 5.300L8 3.100M4.2 6.700L8 8.900M1.2 6A1.5 1.5 0 1 0 4.2 6A1.5 1.5 0 1 0 1.2 6M7.9 2.500A1.4 1.4 0 1 0 10.7 2.500A1.4 1.4 0 1 0 7.9 2.500M7.9 9.500A1.4 1.4 0 1 0 10.7 9.500A1.4 1.4 0 1 0 7.9 9.5",
  menu: "M.7 3H11.300M.7 9H11.3",
  code: "M3.3 3.600L.9 6L3.3 8.400M8.7 3.600L11.1 6L8.7 8.400M6.9 2.800L5.1 9.2",
  car: "M2 6.200L3.1 3.300A1 1 0 0 1 4 2.600H8A1 1 0 0 1 8.9 3.300L10 6.200M1.2 9.400V7.200A1 1 0 0 1 2.2 6.200H9.800A1 1 0 0 1 10.8 7.200V9.400H8.900V8.400H3.100V9.400Z",
  video: "M2.5 1.500H9.500A1.2 1.2 0 0 1 10.7 2.700V9.300A1.2 1.2 0 0 1 9.5 10.500H2.500A1.2 1.2 0 0 1 1.3 9.300V2.700A1.2 1.2 0 0 1 2.5 1.500Z",
  timer: "M7 1.400A4.8 4.8 0 1 1 1.9 3.700M6 6.200L3.4 3.6",
  slides: "M2 1H10A1 1 0 0 1 11 2V7A1 1 0 0 1 10 8H2A1 1 0 0 1 1 7V2A1 1 0 0 1 2 1ZM3.3 6.400L5.2 4.200L6.8 5.700L7.9 4.800L9 6",
  modules: "M1.2 2.400V9.600A1.2 1.2 0 0 0 2.4 10.800H7V1.200H2.400A1.2 1.2 0 0 0 1.2 2.400ZM1.2 4.200H10.800V2.400A1.2 1.2 0 0 0 9.6 1.200H7M10.8 4.200V7.800H7M4.2 4.200V7.800H7M4.2 1.200V4.2",
  view: "M2 1.400H10V5H2ZM2 7H10V10.600H2Z",
  sliders: "M1 3H11M1 6H11M1 9H11M7.5 1.900V4.100M4.2 4.900V7.100M8.2 7.900V10.1",
  phone: "M4 1H8A1 1 0 0 1 9 2V10A1 1 0 0 1 8 11H4A1 1 0 0 1 3 10V2A1 1 0 0 1 4 1Z",
  cart: "M.8 1.600H2.600L4 7.600H9.600L10.9 3.400H3.1",
  spark: "M4.6 3.200L5.8 5.800L8.4 7L5.8 8.200L4.6 10.800L3.4 8.200L.8 7L3.4 5.800ZM9.3 .8L9.9 2.300L11.4 2.900L9.9 3.500L9.3 5L8.7 3.500L7.2 2.900L8.7 2.300Z",
  gift: "M1.5 4H10.500V10.600H1.500ZM1.5 6.300H10.500M6 4V10.600M6 4C3 4 3 1 4.5 1.200C5.6 1.4 6 3 6 4C6 3 6.4 1.4 7.5 1.200C9 1 9 4 6 4",
  chevron: "M4 2L8 6L4 10",
  down: "M2 4L6 8L10 4",
  back: "M11 6H1M5 2L1 6L5 10",
  close: "M1.5 1.500L10.5 10.500M10.5 1.500L1.5 10.5",
}
const filled: Partial<Record<keyof typeof lines, string>> = {
  video: "M4.7 3.700V8.300L8.3 6Z",
  menu: "M1.3 5.300H3.100V6.700H1.300ZM5.1 5.300H6.900V6.700H5.100ZM8.9 5.300H10.700V6.700H8.900Z",
  slides: "M2.6 9.900H4V11.300H2.600ZM5.3 9.900H6.700V11.300H5.300ZM8 9.900H9.400V11.300H8Z",
  cart: "M3.8 9.300A.9 .9 0 1 0 5.6 9.300A.9 .9 0 1 0 3.8 9.300ZM7.9 9.300A.9 .9 0 1 0 9.7 9.300A.9 .9 0 1 0 7.9 9.300Z",
}
export type SignName = keyof typeof lines | "text"

/** A small sign. x and y are its middle. */
export function Sign({
  name,
  x,
  y,
  size,
  color = "var(--s-icon)",
  weight = 1.2,
}: {
  name: SignName
  x: number
  y: number
  size: number
  color?: string
  weight?: number
}) {
  return (
    <g
      transform={`translate(${x - size / 2} ${y - size / 2}) scale(${size / 12})`}
    >
      {name === "text" ? (
        <path
          d="M2 1.600H10V3.800H9.200L8.7 2.600H6.700V9.700L7.9 10V10.700H4.100V10L5.3 9.700V2.600H3.300L2.8 3.800H2Z"
          fill={color}
        />
      ) : (
        <>
          <path
            d={lines[name]}
            fill="none"
            stroke={color}
            strokeWidth={weight}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {filled[name] && <path d={filled[name]} fill={color} />}
        </>
      )}
    </g>
  )
}
