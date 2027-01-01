/*
 * Our own drawings: ten plaster shapes, lit from the top left. A person gets one of
 * them, see looks.ts.
 */

/** What the shapes are painted with. Once on a page that shows any of them. */
export function ShapeLight() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden>
      <defs>
        <radialGradient id="shape-ball" cx=".34" cy=".26" r=".85">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".38" stopColor="#f1eeee" />
          <stop offset=".72" stopColor="#b3adb0" />
          <stop offset="1" stopColor="#77707a" />
        </radialGradient>
        <linearGradient id="shape-round" x1="0" x2="1">
          <stop offset="0" stopColor="#d9d5d6" />
          <stop offset=".28" stopColor="#fff" />
          <stop offset=".62" stopColor="#c3bdc0" />
          <stop offset="1" stopColor="#7b747d" />
        </linearGradient>
        <linearGradient id="shape-top" x1="0" y1="0" x2=".7" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#dcd8d9" />
        </linearGradient>
        <linearGradient id="shape-front" x1="0" y1="0" x2=".5" y2="1">
          <stop offset="0" stopColor="#eeebeb" />
          <stop offset="1" stopColor="#bcb6b9" />
        </linearGradient>
        <linearGradient id="shape-side" x1="0" y1="0" x2=".5" y2="1">
          <stop offset="0" stopColor="#a49da3" />
          <stop offset="1" stopColor="#746d76" />
        </linearGradient>
        <radialGradient id="shape-tube" cx=".5" cy=".5" r=".5">
          <stop offset=".46" stopColor="#777079" />
          <stop offset=".56" stopColor="#c5bfc2" />
          <stop offset=".7" stopColor="#fff" />
          <stop offset=".84" stopColor="#d2cdcf" />
          <stop offset="1" stopColor="#857e87" />
        </radialGradient>
        <linearGradient id="shape-dusk" x1=".15" y1="0" x2=".85" y2="1">
          <stop offset=".35" stopColor="#4b4450" stopOpacity="0" />
          <stop offset="1" stopColor="#4b4450" stopOpacity=".6" />
        </linearGradient>
        <linearGradient id="shape-low" x1="0" y1="0" x2="0" y2="1">
          <stop offset=".45" stopColor="#4b4450" stopOpacity="0" />
          <stop offset="1" stopColor="#4b4450" stopOpacity=".5" />
        </linearGradient>
        <radialGradient id="shape-ground">
          <stop offset="0" stopColor="#1f1820" stopOpacity=".62" />
          <stop offset=".55" stopColor="#1f1820" stopOpacity=".24" />
          <stop offset="1" stopColor="#1f1820" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  )
}

export function Shape({ n, className }: { n: number; className?: string }) {
  return (
    <svg viewBox="0 0 120 120" aria-hidden className={className}>
      {shapes[n]}
    </svg>
  )
}

const shapes = [
  // Ball
  <>
    <ellipse cx="68" cy="104" rx="48" ry="11" fill="url(#shape-ground)" />
    <circle cx="60" cy="60" r="43" fill="url(#shape-ball)" />
  </>,
  // Cone
  <>
    <ellipse cx="70" cy="104" rx="46" ry="10" fill="url(#shape-ground)" />
    <path
      fill="url(#shape-round)"
      d="M60 14C62 14 63 15 64 17L99 96A39 11 0 0 1 21 96L56 17C57 15 58 14 60 14Z"
    />
  </>,
  // Cube
  <>
    <ellipse cx="70" cy="102" rx="52" ry="12" fill="url(#shape-ground)" />
    <path fill="url(#shape-top)" d="M60 18 98 38 60 58 22 38Z" />
    <path fill="url(#shape-front)" d="M22 38 60 58V103L22 82Z" />
    <path fill="url(#shape-side)" d="M98 38 60 58V103L98 82Z" />
  </>,
  // Ring
  <>
    <ellipse cx="68" cy="106" rx="42" ry="9" fill="url(#shape-ground)" />
    <path
      fill="url(#shape-tube)"
      fillRule="evenodd"
      d="M60 16A44 44 0 1 1 60 104A44 44 0 1 1 60 16ZM60 40A20 20 0 1 0 60 80A20 20 0 1 0 60 40Z"
    />
    <path
      fill="url(#shape-dusk)"
      fillRule="evenodd"
      d="M60 16A44 44 0 1 1 60 104A44 44 0 1 1 60 16ZM60 40A20 20 0 1 0 60 80A20 20 0 1 0 60 40Z"
    />
  </>,
  // Arch
  <>
    <ellipse cx="70" cy="103" rx="50" ry="11" fill="url(#shape-ground)" />
    <clipPath id="shape-gate">
      <path d="M40 102V58A15 15 0 0 1 70 58V102Z" />
    </clipPath>
    <path fill="url(#shape-side)" d="M55 21 67 15A37 37 0 0 1 104 52V96L92 102V58Z" />
    <path
      clipPath="url(#shape-gate)"
      fill="url(#shape-side)"
      fillRule="evenodd"
      d="M36 40H74V104H36ZM52 104V52A15 15 0 0 1 82 52V104Z"
    />
    <path
      fill="url(#shape-front)"
      d="M18 102V58A37 37 0 0 1 92 58V102H70V58A15 15 0 0 0 40 58V102Z"
    />
  </>,
  // Can
  <>
    <ellipse cx="70" cy="102" rx="46" ry="11" fill="url(#shape-ground)" />
    <path fill="url(#shape-round)" d="M26 32V92A34 12 0 0 0 94 92V32Z" />
    <ellipse cx="60" cy="32" rx="34" ry="12" fill="url(#shape-top)" />
  </>,
  // Pawn
  <>
    <ellipse cx="68" cy="104" rx="50" ry="10" fill="url(#shape-ground)" />
    <path fill="url(#shape-ball)" d="M18 98A42 42 0 0 1 102 98 42 9 0 0 1 18 98Z" />
    <circle cx="60" cy="38" r="20" fill="url(#shape-ball)" />
  </>,
  // Steps
  <>
    <ellipse cx="68" cy="102" rx="54" ry="11" fill="url(#shape-ground)" />
    <path fill="url(#shape-side)" d="M88 30 102 22V94L88 102Z" />
    <path
      fill="url(#shape-top)"
      d="M16 78 30 70H40V78ZM40 54 54 46H64V54ZM64 30 78 22H102L88 30Z"
    />
    <path fill="url(#shape-front)" d="M16 102V78H40V54H64V30H88V102Z" />
  </>,
  // Pill
  <>
    <ellipse cx="66" cy="106" rx="46" ry="9" fill="url(#shape-ground)" />
    <g transform="rotate(38 60 60)">
      <rect x="37" y="11" width="46" height="98" rx="23" fill="url(#shape-round)" />
      <rect x="37" y="11" width="46" height="98" rx="23" fill="url(#shape-low)" />
    </g>
  </>,
  // Tower
  <>
    <ellipse cx="70" cy="103" rx="52" ry="11" fill="url(#shape-ground)" />
    <path fill="url(#shape-round)" d="M18 82V97A42 12 0 0 0 102 97V82Z" />
    <ellipse cx="60" cy="82" rx="42" ry="12" fill="url(#shape-top)" />
    <path fill="url(#shape-round)" d="M30 60V75A30 9 0 0 0 90 75V60Z" />
    <ellipse cx="60" cy="60" rx="30" ry="9" fill="url(#shape-top)" />
    <path fill="url(#shape-round)" d="M42 39V54A18 6 0 0 0 78 54V39Z" />
    <ellipse cx="60" cy="39" rx="18" ry="6" fill="url(#shape-top)" />
  </>,
]
