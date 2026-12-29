import { useId } from "react"

export type DrawingName =
  | "envelope"
  | "log"
  | "search"
  | "people"
  | "plug"
  | "lock"

const ink =
  "fill-none stroke-(--draw-ink) stroke-4 [stroke-linecap:round]"
const lip =
  "fill-none stroke-(--draw-lip) stroke-[1.4] [stroke-linecap:round]"
const ghost =
  "fill-none stroke-line-strong stroke-[1.6] [stroke-linecap:round]"
const dot = "fill-(--draw-ink)"

/**
 * Six small drawings of our own, lit from above like the panels. They follow
 * the theme by themselves. Hidden from screen readers: the text says it all.
 */
export function Drawing({
  name,
  className,
}: {
  name: DrawingName
  className?: string
}) {
  // Several drawings can be in the document at once.
  const id = useId()
  const paint = {
    front: `url(#${id}front)`,
    back: `url(#${id}back)`,
    blue: `url(#${id}blue)`,
    shadow: `url(#${id}shadow)`,
  }
  const Shape = shapes[name]
  return (
    <svg
      viewBox="0 0 148 108"
      fill="none"
      aria-hidden
      className={`overflow-visible ${className}`}
    >
      <defs>
        <linearGradient id={`${id}front`} x2=".3" y2="1">
          <stop className="[stop-color:var(--draw-front-1)]" />
          <stop offset=".25" className="[stop-color:var(--draw-front-2)]" />
          <stop offset="1" className="[stop-color:var(--draw-front-3)]" />
        </linearGradient>
        <linearGradient id={`${id}back`} x2="0" y2="1">
          <stop className="[stop-color:var(--draw-front-1)]" />
          <stop offset="1" className="[stop-color:var(--draw-back)]" />
        </linearGradient>
        <linearGradient id={`${id}blue`} x2=".3" y2="1">
          <stop stopColor="#8fbcff" />
          <stop offset=".45" stopColor="#3f7dec" />
          <stop offset="1" stopColor="#1f55cb" />
        </linearGradient>
        <radialGradient id={`${id}glow`}>
          <stop stopColor="#4886ff" stopOpacity=".3" />
          <stop offset="1" stopColor="#4886ff" stopOpacity="0" />
        </radialGradient>
        <filter id={`${id}shadow`} x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow
            dx="0"
            dy="3"
            stdDeviation="3.5"
            className="[flood-color:var(--draw-shadow)]"
          />
        </filter>
      </defs>
      <ellipse cx="74" cy="58" rx="74" ry="50" fill={`url(#${id}glow)`} />
      <Shape {...paint} />
    </svg>
  )
}

type Paint = Record<"front" | "back" | "blue" | "shadow", string>

const shapes: Record<DrawingName, React.ComponentType<Paint>> = {
  envelope: ({ front, back, blue, shadow }) => (
    <>
      <rect x="34" y="38" width="80" height="54" rx="13" fill={back} />
      <g transform="rotate(-3 74 40)">
        <rect x="43" y="13" width="62" height="62" rx="7" className="fill-(--draw-paper)" filter={shadow} />
        <rect x="51" y="22" width="9" height="9" rx="3" fill={blue} />
        <path d="M65 26.5h21M51 38h45M51 45h38M51 52h42" className={ink} />
      </g>
      <path d="M34 50c0-3 3-4 5.5-2.3L70 67.5a7 7 0 0 0 8 0l30.5-19.8C111 46 114 47 114 50v29a13 13 0 0 1-13 13H47a13 13 0 0 1-13-13Z" fill={front} filter={shadow} />
      <path d="M34.7 49.8c.4-2.2 2.9-2.7 4.8-1.4L70 68.2a7 7 0 0 0 8 0l30.5-19.8c1.9-1.3 4.4-.8 4.8 1.4" className={lip} />
    </>
  ),
  log: ({ front, back, blue, shadow }) => (
    <>
      <rect x="46" y="15" width="56" height="60" rx="10" fill={back} />
      <rect x="39" y="23" width="70" height="62" rx="11" fill={back} filter={shadow} />
      <rect x="32" y="32" width="84" height="60" rx="12" fill={front} filter={shadow} />
      <path d="M44 32.7h60" className={lip} />
      <path d="M47 47v30" className={ink} opacity=".5" />
      <circle cx="47" cy="47" r="5" fill={blue} />
      <circle cx="47" cy="62" r="4" className={dot} />
      <circle cx="47" cy="77" r="4" className={dot} />
      <path d="M59 47h42M59 62h32M59 77h38" className={ink} />
    </>
  ),
  search: ({ front, back, blue, shadow }) => (
    <>
      <rect x="30" y="19" width="66" height="72" rx="12" fill={front} filter={shadow} />
      <path d="M42 19.7h42" className={lip} />
      <path d="M42 36h38M42 48h30M42 60h18M42 72h24" className={ink} />
      <path d="m101 77 13 13" stroke={back} strokeWidth="11" strokeLinecap="round" filter={shadow} />
      <path d="m100 75 13 13" className={lip} opacity=".6" />
      <circle cx="87" cy="61" r="20" fill={blue} fillOpacity=".9" filter={shadow} />
      <circle cx="87" cy="61" r="20" stroke={front} strokeWidth="5" />
      <path d="M75 57a13 13 0 0 1 9-8.5" stroke="#fff" strokeOpacity=".85" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  people: ({ blue, shadow }) => (
    <>
      <g className={ghost}>
        <rect x="14" y="40" width="38" height="38" rx="12" strokeDasharray="4 5" />
        <path d="M33 53v12M27 59h12" />
        <rect x="96" y="40" width="38" height="38" rx="12" strokeDasharray="4 5" />
        <path d="M115 53v12M109 59h12" />
      </g>
      <rect x="46" y="25" width="56" height="64" rx="18" fill={blue} filter={shadow} />
      <path d="M62 25.7h24" className={lip} />
      <circle cx="74" cy="49" r="10" fill="#fff" />
      <path d="M56.5 77c1.5-9 8.5-14 17.5-14s16 5 17.5 14c-4.5 4-10.5 6-17.5 6s-13-2-17.5-6Z" fill="#fff" fillOpacity=".82" />
    </>
  ),
  plug: ({ front, back, blue, shadow }) => (
    <>
      <path d="M8 74c12 0 12-18 26-18M140 38c-12 0-12 18-26 18" stroke={back} strokeWidth="7" strokeLinecap="round" />
      <rect x="30" y="37" width="32" height="38" rx="10" fill={front} filter={shadow} />
      <path d="M38 37.7h16" className={lip} />
      <path d="M62 47h9M62 65h9" stroke={back} strokeWidth="5" strokeLinecap="round" />
      <rect x="86" y="37" width="32" height="38" rx="10" fill={blue} filter={shadow} />
      <path d="M94 37.7h16" className={lip} />
      <path d="M92 47h5M92 65h5" stroke="#0b2464" strokeOpacity=".6" strokeWidth="5" strokeLinecap="round" />
      <path d="M78.5 27v-7M70 30l-4-5M87 30l4-5" className={ink} />
    </>
  ),
  lock: ({ front, back, blue, shadow }) => (
    <>
      <path d="M55 48V36a19 19 0 0 1 38 0v12" stroke={back} strokeWidth="10" />
      <path d="M51.5 46V36a22.5 22.5 0 0 1 38-16" className={lip} opacity=".5" />
      <rect x="42" y="43" width="64" height="50" rx="15" fill={front} filter={shadow} />
      <path d="M57 43.7h34" className={lip} />
      <circle cx="74" cy="64" r="7.5" fill={blue} />
      <path d="M71 68h6l2 12H69Z" fill={blue} />
    </>
  ),
}
