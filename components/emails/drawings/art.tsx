import { useId } from "react"

import "./drawings.css"

/**
 * What the drawings of the builder share: paper with a soft grain and a lit
 * edge, floating tiles, lines of text, and a few Iconsax icons (Linear, free set).
 * Drawn for SENDBOX.
 */

/** Names for gradients and filters that stay unique when a drawing is on the page twice. */
export function useNames() {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "")
  return {
    name: (part: string) => `${id}-${part}`,
    use: (part: string) => `url(#${id}-${part})`,
  }
}
export type Names = ReturnType<typeof useNames>

/** Draw it once in every drawing, first. */
export function ArtDefs({ names }: { names: Names }) {
  const down = { x1: 0, y1: 0, x2: 0, y2: 1 }
  const across = { x1: 0, y1: 0, x2: 1, y2: 1 }
  const fade = (part: string, from: string, to: string, way = down) => (
    <linearGradient id={names.name(part)} {...way}>
      <stop offset="0" stopColor={`var(--d-${from})`} />
      <stop offset="1" stopColor={`var(--d-${to})`} />
    </linearGradient>
  )
  return (
    <defs>
      {fade("page", "page", "page-low")}
      {fade("edge", "edge", "edge-low", across)}
      {fade("tile", "tile", "tile-low")}
      {fade("blue", "blue", "blue-low")}
      {fade("blue-edge", "blue-edge", "blue-low", across)}
      {fade("green", "green", "green-low")}
      {fade("green-edge", "green-edge", "green-low", across)}
      {/* Specks, cut to the shape they lie on */}
      <filter id={names.name("grain")} x="0" y="0" width="1" height="1">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.9"
          numOctaves="2"
          seed="4"
          result="noise"
        />
        <feColorMatrix
          in="noise"
          values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.6 0 0 0 -1.05"
          result="specks"
        />
        <feFlood floodColor="var(--d-grain)" />
        <feComposite in2="specks" operator="in" />
        <feComposite in2="SourceAlpha" operator="in" result="grain" />
        <feMerge>
          <feMergeNode in="SourceGraphic" />
          <feMergeNode in="grain" />
        </feMerge>
      </filter>
      <filter id={names.name("cast")} x="-60%" y="-60%" width="220%" height="240%">
        <feGaussianBlur stdDeviation="6" />
      </filter>
    </defs>
  )
}

type Box = { x: number; y: number; w: number; h: number; r?: number }

/** A sheet of paper. The plain one is the email, the colored ones lie behind it. */
export function Paper({
  names,
  color,
  x,
  y,
  w,
  h,
  r = 20,
}: Box & { names: Names; color?: "blue" | "green" }) {
  const place = { x, y, width: w, height: h, rx: r }
  return (
    <>
      {!color && (
        <rect
          {...place}
          y={y + 7}
          fill="var(--d-shadow)"
          opacity="0.7"
          filter={names.use("cast")}
        />
      )}
      <rect
        {...place}
        fill={names.use(color ?? "page")}
        filter={color && names.use("grain")}
      />
      <rect
        x={x + 0.5}
        y={y + 0.5}
        width={w - 1}
        height={h - 1}
        rx={r - 0.5}
        fill="none"
        stroke={names.use(color ? `${color}-edge` : "edge")}
      />
    </>
  )
}

/** Lines of text: [x, y, width], each as thick as `size`. */
export function Lines({
  at,
  size = 5.5,
}: {
  at: [x: number, y: number, width: number][]
  size?: number
}) {
  return at.map(([x, y, width]) => (
    <rect
      key={`${x}-${y}`}
      x={x}
      y={y}
      width={width}
      height={size}
      rx={size / 2.6}
      fill="var(--d-line)"
    />
  ))
}

const icons = {
  /** text */
  text: [
    "M2.67 7.17V5.35C2.67 4.2 3.6 3.28 4.74 3.28H19.26C20.41 3.28 21.33 4.21 21.33 5.35V7.17",
    "M12 20.72V4.11",
    "M8.06 20.72H15.94",
  ],
  /** gallery */
  picture: [
    "M9 22H15C20 22 22 20 22 15V9C22 4 20 2 15 2H9C4 2 2 4 2 9V15C2 20 4 22 9 22Z",
    "M9 10C10.1 10 11 9.1 11 8C11 6.9 10.1 6 9 6C7.9 6 7 6.9 7 8C7 9.1 7.9 10 9 10Z",
    "M2.67 18.95L7.6 15.64C8.39 15.11 9.53 15.17 10.24 15.78L10.57 16.07C11.35 16.74 12.61 16.74 13.39 16.07L17.55 12.5C18.33 11.83 19.59 11.83 20.37 12.5L22 13.9",
  ],
  /** star */
  star: [
    "M13.73 3.51L15.49 7.03C15.73 7.52 16.37 7.99 16.91 8.08L20.1 8.61C22.14 8.95 22.62 10.43 21.15 11.89L18.67 14.37C18.25 14.79 18.02 15.6 18.15 16.18L18.86 19.25C19.42 21.68 18.13 22.62 15.98 21.35L12.99 19.58C12.45 19.26 11.56 19.26 11.01 19.58L8.02 21.35C5.88 22.62 4.58 21.67 5.14 19.25L5.85 16.18C5.98 15.6 5.75 14.79 5.33 14.37L2.85 11.89C1.39 10.43 1.86 8.95 3.9 8.61L7.09 8.08C7.62 7.99 8.26 7.52 8.5 7.03L10.26 3.51C11.22 1.6 12.78 1.6 13.73 3.51Z",
  ],
  /** arrow-down */
  arrowDown: ["M18.07 14.43L12 20.5L5.93 14.43", "M12 3.5V20.33"],
  /** mouse-square, here for a button */
  button: [
    "M22 11V9C22 4 20 2 15 2H9C4 2 2 4 2 9V15C2 20 4 22 9 22H11",
    "M20.95 17.79L19.42 18.31C19 18.45 18.66 18.78 18.52 19.21L18 20.74C17.55 22.09 15.65 22.06 15.23 20.71L13.47 15.05C13.13 13.92 14.17 12.87 15.29 13.22L20.96 14.98C22.3 15.4 22.32 17.34 20.95 17.79Z",
  ],
}
export type ArtIconName = keyof typeof icons

/** x and y are its middle. */
export function ArtIcon({
  name,
  x,
  y,
  size,
  color = "var(--d-tile-ink)",
  weight = 1.9,
}: {
  name: ArtIconName
  x: number
  y: number
  size: number
  color?: string
  weight?: number
}) {
  return (
    <g
      transform={`translate(${x - size / 2} ${y - size / 2}) scale(${size / 24})`}
      fill="none"
      stroke={color}
      strokeWidth={weight}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {icons[name].map((shape) => (
        <path key={shape} d={shape} />
      ))}
    </g>
  )
}

/** A floating tile with an icon. x and y are its middle. */
export function FloatingTile({
  names,
  icon,
  x,
  y,
  size = 40,
}: {
  names: Names
  icon: ArtIconName
  x: number
  y: number
  size?: number
}) {
  const [left, top] = [x - size / 2, y - size / 2]
  const r = size * 0.27
  return (
    <>
      <rect
        x={left + 1}
        y={top + size * 0.22}
        width={size - 2}
        height={size}
        rx={r}
        fill="var(--d-shadow)"
        filter={names.use("cast")}
      />
      <rect
        x={left}
        y={top}
        width={size}
        height={size}
        rx={r}
        fill={names.use("tile")}
        filter={names.use("grain")}
      />
      <rect
        x={left + 0.5}
        y={top + 0.5}
        width={size - 1}
        height={size - 1}
        rx={r - 0.5}
        fill="none"
        stroke={names.use("edge")}
      />
      <ArtIcon name={icon} x={x} y={y} size={size * 0.46} weight={2} />
    </>
  )
}
