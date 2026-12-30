import type { ReactNode } from "react"

import { useNames } from "./art"
import { Art, Box, INK, Logo, Sign, T } from "./storyParts"

/** The modules in the panel of the demo, each at its place on the 585 x 443 grid. */

type Module = { at: [x: number, y: number, w: number, h: number]; art: ReactNode }

const X = 26
const W = 164.5
const at = (y: number, h: number): Module["at"] => [X, y, W, h]


/** The slim header that is dragged into the email. */
export const HEADER = at(192, 17)
export const HeaderModule = () => (
  <Art at={HEADER}>
    <Box at={HEADER} r={3.6} fill="var(--s-module)" />
    <Logo x={50.7} y={202.4} w={40.5} color="var(--s-logo-small)" thin />
    <T x={175.5} y={200.4} w={27} size={3.4} weight={350} color="var(--s-logo-small)" end>
      +1 555 010 0142
    </T>
    <T x={175.5} y={204.4} w={38} size={3.4} weight={350} color="var(--s-logo-small)" end>
      HELLO@EXAMPLE.COM
    </T>
  </Art>
)

const fields = [50, 89.2, 128, 167]

export const headers: Module[] = [
  {
    at: at(114.2, 35.5),
    art: (
      <Art at={at(114.2, 35.5)}>
        <Box at={at(114.2, 35.5)} r={4} fill="var(--s-module)" />
        <path
          d="M26 121V118.200A4 4 0 0 1 30 114.200H186.500A4 4 0 0 1 190.5 118.200V121Z"
          fill="#0a26d6"
        />
        <T x={107} y={118.9} w={90} size={4.2} weight={500} color="#fff" middle>
          Good morning! Here is your letter. Enjoy it
        </T>
        <Box at={[X, 121, W, 11.2]} fill="#b0b6f5" />
        <T x={108.2} y={128.4} w={161} size={4.9} color="#2532c4" middle>
          THIS IS THE PLACE FOR A SHORT LINE, AN OFFER OR ONE GOOD WORD
        </T>
        <Logo x={88} y={143.8} w={40} />
      </Art>
    ),
  },
  {
    at: at(160, 22),
    art: (
      <Art at={at(160, 22)}>
        <Box at={at(160, 22)} r={4.6} fill="#fdb71a" />
        <text
          x="108.2"
          y="174.6"
          fontSize="9.4"
          fontWeight="900"
          fill="#141414"
          stroke="#141414"
          strokeWidth="0.7"
          textAnchor="middle"
          textLength="26"
          lengthAdjust="spacingAndGlyphs"
        >
          hello
        </text>
      </Art>
    ),
  },
  { at: HEADER, art: <HeaderModule /> },
  {
    at: at(219.7, 39),
    art: (
      <Art at={at(219.7, 39)}>
        <Box at={at(219.7, 39)} r={4} fill="#ccc" />
        <Logo x={32.4} y={233.8} w={49} color="#14143f" />
        <path
          d="M26 244H190.500M69.5 244V258.700M108.5 244V258.700M147.5 244V258.7"
          stroke="#7a7a7a"
          strokeWidth="0.6"
        />
        {fields.map((x) => (
          <T key={x} x={x} y={253.2} w={14.5} size={4.5} weight={500} color="#33333f" middle>
            WORDS
          </T>
        ))}
      </Art>
    ),
  },
  {
    at: at(269.2, 29),
    art: (
      <Art at={at(269.2, 29)}>
        <Box at={at(269.2, 29)} r={4} fill="#051edb" />
        <path
          d="M70 273.500V294M109 273.500V294M147.7 273.500V294"
          stroke="#8e9bf5"
          strokeWidth="0.6"
        />
        {(
          [
            ["phone", "APP", 8.5],
            ["cart", "BASKET", 16],
            ["spark", "NEWS", 13.5],
            ["gift", "PRESENTS", 21],
          ] as const
        ).map(([sign, word, w], i) => (
          <g key={word}>
            <Sign
              name={sign}
              x={[50.5, 89.7, 128, 166.7][i]}
              y={279.8}
              size={6}
              color="#dfe3ff"
            />
            <T
              x={[50.5, 89.5, 128, 166.5][i]}
              y={290.4}
              w={w}
              size={4.5}
              color="#fff"
              middle
            >
              {word}
            </T>
          </g>
        ))}
      </Art>
    ),
  },
  {
    at: at(308.5, 30.5),
    art: (
      <Art at={at(308.5, 30.5)}>
        <Box at={at(308.5, 30.5)} r={4} fill="var(--s-module-low)" />
        <Logo x={36.3} y={326.8} w={45.5} color="#d92530" />
        {(
          [
            [103, 11.5, "HOME"],
            [126, 18, "GARDEN"],
            [148.2, 9.5, "TOYS"],
            [170.3, 14, "SPORT"],
          ] as const
        ).map(([x, w, word]) => (
          <T key={word} x={x} y={325.7} w={w} size={4.3} weight={800} middle>
            {word}
          </T>
        ))}
        <path
          d="M114.5 321.300V327.500M136.5 321.300V327.500M159.5 321.300V327.5"
          stroke={INK}
          strokeWidth="0.6"
        />
      </Art>
    ),
  },
  {
    at: at(350, 31),
    art: (
      <Art at={at(350, 31)}>
        <Box at={at(350, 31)} r={4} fill="var(--s-module-low)" />
        <T x={108.5} y={360} w={46} size={9} color="var(--s-tickets)" middle>
          my.evenings
        </T>
        {(
          [
            ["#62c0bd", "CONCERTS", 18],
            ["#f062ae", "FILMS", 14],
            ["#ffcd69", "THEATRE", 17],
            ["#b8659f", "COMEDY", 15],
          ] as const
        ).map(([color, word, w], i) => (
          <g key={word}>
            <Box at={[35.8 + i * 36.4, 366.2, 36.5, 9.6]} fill={color} />
            <T
              x={54 + i * 36.4}
              y={372.5}
              w={w}
              size={3.9}
              weight={600}
              color="#fff"
              middle
            >
              {word}
            </T>
          </g>
        ))}
      </Art>
    ),
  },
  {
    at: at(391.8, 19.7),
    art: (
      <Art at={at(391.8, 19.7)}>
        <Box at={at(391.8, 19.7)} r={4} fill="var(--s-gray)" />
        <Logo x={32.4} y={404.8} w={49.3} color="#fff" />
        {/* a letter, a heart, a camera, a film: signs of our own */}
        <circle cx="145.5" cy="401.5" r="2.9" fill="#fff" />
        <path
          d="M143.9 400.600L145.5 401.900L147.1 400.6"
          fill="none"
          stroke="var(--s-gray)"
          strokeWidth="0.7"
        />
        <path
          d="M156.2 404.200C152.6 401.9 153.3 398.9 155 399.100C155.8 399.2 156.2 400 156.2 400.300C156.2 400 156.6 399.2 157.4 399.100C159.1 398.9 159.8 401.9 156.2 404.200Z"
          fill="none"
          stroke="#fff"
          strokeWidth="0.7"
        />
        <rect
          x="164.4"
          y="399.3"
          width="5.4"
          height="4.6"
          rx="1"
          fill="none"
          stroke="#fff"
          strokeWidth="0.7"
        />
        <circle cx="167.1" cy="401.6" r="1.1" fill="#fff" />
        <Box at={[175, 399.3, 6.2, 4.6]} r={1.4} fill="#fff" />
        <path d="M177.3 400.400V402.800L179.4 401.600Z" fill="var(--s-gray)" />
      </Art>
    ),
  },
]

/* ---------- Banners ---------- */

const WAVES = at(115, 101)
function WavesBanner() {
  const { name, use } = useNames()
  return (
    <Art at={WAVES}>
      <defs>
        <filter id={name("wet")} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <filter id={name("damp")} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="0.35" />
        </filter>
        {/* the grain of watercolour paper */}
        <filter id={name("paper")} x="0" y="0" width="1" height="1">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9 1.2"
            numOctaves="3"
            seed="8"
          />
          <feColorMatrix values="0 0 0 0 .36  0 0 0 0 .1  0 0 0 0 .42  0 1.7 0 0 -.78" />
        </filter>
        <linearGradient id={name("mist")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d9b8ea" />
          <stop offset="0.5" stopColor="#b9aeea" />
          <stop offset="1" stopColor="#cbb3ee" />
        </linearGradient>
        <linearGradient id={name("plum")} x1="0" y1="0" x2="1" y2="0.8">
          <stop offset="0" stopColor="#d565b4" />
          <stop offset="0.45" stopColor="#8f4cb4" />
          <stop offset="1" stopColor="#a765c6" />
        </linearGradient>
        <linearGradient id={name("ember")} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0" stopColor="#ff9a7c" />
          <stop offset="1" stopColor="#e0609c" />
        </linearGradient>
        <clipPath id={name("cut")}>
          <rect x={X} y="115" width={W} height="101" rx="4" />
        </clipPath>
      </defs>
      <g clipPath={use("cut")}>
        <Box at={WAVES} fill="#f39bb0" />
        <g filter={use("wet")}>
          <ellipse cx="36" cy="136" rx="26" ry="34" fill="#9c45ab" />
          <ellipse cx="84" cy="148" rx="30" ry="22" fill="#ff9c86" />
          <ellipse cx="112" cy="172" rx="26" ry="14" fill="#f4749f" />
          <ellipse cx="146" cy="126" rx="24" ry="12" fill="#ff9a84" />
          <ellipse cx="44" cy="180" rx="26" ry="9" fill="#e9b3de" />
          <ellipse cx="172" cy="138" rx="15" ry="13" fill="#9a4fb6" />
          <ellipse cx="140" cy="184" rx="14" ry="16" fill="#b04ea8" />
        </g>
        <g filter={use("damp")}>
          <path
            d="M46 115C58 118 66 130 80 134C98 139 112 130 128 138C146 147 150 172 168 184C176 189 184 191 190.5 191V160C176 156 172 140 158 133C140 124 116 128 100 115Z"
            fill={use("mist")}
          />
          <path
            d="M166 115C172 120 174 128 180 134C184 138 187 143 190.5 150V115Z"
            fill="#beaeec"
            opacity="0.9"
          />
          <path
            d="M136 166C146 166 150 177 159 187C168 196 180 197 190.5 195V216H168C158 205 146 200 138 190C131 182 128 168 136 166Z"
            fill={use("plum")}
          />
          <path
            d="M26 180C38 178 46 190 60 194C80 200 98 196 116 204C124 208 130 212 134 216H26Z"
            fill={use("mist")}
          />
          <path
            d="M26 187C36 188 44 196 56 199C70 203 84 206 94 216H26Z"
            fill={use("ember")}
          />
        </g>
        <g fill="none" stroke="#fff" strokeOpacity="0.42" strokeWidth="0.4">
          <path d="M26 120C36 121 44 126 50 132" />
          <path d="M26 148C40 143 50 152 62 160C78 171 96 168 114 176" />
          <path d="M26 152C40 147 50 157 62 165C78 176 94 173 110 181" />
          <path d="M26 157C38 152 48 162 60 170C74 180 88 180 102 186" />
          <path d="M120 117C132 118 142 122 150 128" />
          <path d="M26 192C38 192 48 202 62 205" />
          <path d="M140 186C150 188 158 200 172 206" />
        </g>
        <g fill="none" stroke="#6d2f93" strokeOpacity="0.6" strokeWidth="0.4">
          <path d="M88 121C98 117 106 122 104 130" />
          <path d="M150 146C160 148 166 158 174 168L178 174" />
          <path d="M156 146C168 150 174 164 190.5 170" />
          <path d="M138 198C146 200 152 208 160 216" />
        </g>
        <rect
          x={X}
          y="115"
          width={W}
          height="101"
          filter={use("paper")}
          opacity="0.4"
        />
      </g>
      <T x={108.3} y={139} w={50} size={15.6} weight={700} color="#0c0810" middle>
        Create
      </T>
      <T x={108.3} y={154.4} w={75} size={15.6} weight={700} color="#0c0810" middle>
        something
      </T>
      <T x={108.3} y={169.6} w={50} size={15.6} weight={700} color="#0c0810" middle>
        lovely
      </T>
      <Box at={[78.8, 184.6, 59, 15.2]} r={7.6} fill="#050505" />
      <T x={108.3} y={194.1} w={31} size={5.8} weight={600} color="#fff" middle>
        Try it today
      </T>
      <T x={108.5} y={207} w={35} size={4} weight={500} color="#241433" middle>
        * It takes a minute
      </T>
    </Art>
  )
}

export const BLUE = at(225.1, 91.3)
/** The blue banner in any size. `of` is the name of the one Reader on the page. */
export function BlueBanner({
  of,
  size = [W, 91.3],
}: {
  of: string
  size?: [number, number]
}) {
  const { name, use } = useNames()
  /* As much of its height as fits the box */
  const h = (608 * size[1]) / size[0]
  return (
    <Art at={[0, (340 - h) / 2, 608, h]} size={size}>
      <defs>
        <clipPath id={name("cut")}>
          <rect
            y={(340 - h) / 2}
            width="608"
            height={h}
            rx={(4 * 608) / size[0]}
          />
        </clipPath>
      </defs>
      <g clipPath={use("cut")}>
        <use href={`#${of}`} />
      </g>
    </Art>
  )
}

const GREEN = at(327, 85)
/** A dress on a stand, in the light of a shop window. */
function GreenBanner() {
  const { name, use } = useNames()
  return (
    <Art at={GREEN}>
      <defs>
        <radialGradient id={name("wall")} cx="0.46" cy="0.62" r="0.7">
          <stop offset="0" stopColor="#0a8a69" />
          <stop offset="0.55" stopColor="#076149" />
          <stop offset="1" stopColor="#03241c" />
        </radialGradient>
        <linearGradient id={name("cloth")} x2="1" y2="0.3">
          <stop offset="0" stopColor="#e4cfb2" />
          <stop offset="0.5" stopColor="#b8906b" />
          <stop offset="1" stopColor="#6e4c36" />
        </linearGradient>
        <linearGradient id={name("fold")} x2="0" y2="1">
          <stop offset="0" stopColor="#2b1710" stopOpacity="0.15" />
          <stop offset="1" stopColor="#2b1710" stopOpacity="0.75" />
        </linearGradient>
        <linearGradient id={name("wood")} x2="1">
          <stop offset="0" stopColor="#e9c9a0" />
          <stop offset="1" stopColor="#7f5535" />
        </linearGradient>
        <pattern
          id={name("print")}
          width="11"
          height="10"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(18)"
        >
          <path
            d="M2 5C2 2 5 2 5 4.500C5 7 2.5 6.5 3.5 4.500M7 1.500C9 1 9.5 3.5 8 4M7 7C9.5 6 10.5 8 8.5 9M1 8.500C2 8 3 8.5 3 9.5"
            fill="none"
            stroke="#4a2a1c"
            strokeWidth="0.9"
            strokeLinecap="round"
          />
          <circle cx="6.2" cy="5.6" r="0.7" fill="#fff1dc" />
          <circle cx="9.6" cy="5.6" r="0.5" fill="#8c3f2b" />
        </pattern>
        <clipPath id={name("cut")}>
          <rect x={X} y="327" width={W} height="85" rx="4" />
        </clipPath>
      </defs>
      <g clipPath={use("cut")}>
        <Box at={GREEN} fill={use("wall")} />
        <path
          d="M54 412C66 392 92 379 128 376.500C156 374.5 176 376 190.5 378V412Z"
          fill="#0b1a16"
        />
        {/* the stand */}
        <Box at={[139.6, 328, 3.8, 9]} r={1.6} fill={use("wood")} />
        <ellipse cx="141.5" cy="329" rx="3.6" ry="1.7" fill="#f0d5b0" />
        <path
          d="M135 336C138 334.5 145 334.5 148 336L156 340C158 341 158 343.5 156.5 345L151.5 349H131.500L126.5 345C125 343.5 125 341 127 340Z"
          fill="#d9b48c"
        />
        {/* the dress */}
        <path
          d="M131 338.500C133 344 138 347 141.5 347C145 347 150 344 152 338.500L154.5 339.700C154 347 153.5 353 151.5 359.500C150.5 363.5 151 366 152 368.500C160 380 178 396 190.5 404V412H78C92 398 118 384 131 368.500C132 366 132.5 363.5 131.5 359.500C129.5 353 129 347 128.5 339.700Z"
          fill={use("cloth")}
        />
        <path
          d="M131 338.500C133 344 138 347 141.5 347C145 347 150 344 152 338.500L154.5 339.700C154 347 153.5 353 151.5 359.500C150.5 363.5 151 366 152 368.500C160 380 178 396 190.5 404V412H78C92 398 118 384 131 368.500C132 366 132.5 363.5 131.5 359.500C129.5 353 129 347 128.5 339.700Z"
          fill={use("print")}
          opacity="0.62"
        />
        <g fill={use("fold")}>
          <path d="M133 369C122 388 108 401 100 412H112C120 398 130 385 135 370Z" />
          <path d="M138 370C133 388 129 401 126 412H136C138 398 140 384 140.5 370Z" />
          <path d="M145 370C148 386 152 400 157 412H168C160 398 152 384 147 370Z" />
          <path d="M150 369C160 384 174 399 186 409L190.5 408V404C176 394 162 380 152 369Z" />
        </g>
        <path
          d="M130.8 366.500C137 368.8 146 368.8 152 366.500L152.3 369.300C146 371.6 137 371.6 130.5 369.300Z"
          fill="#4a2417"
        />
        <path
          d="M80 411C94 399 118 385 131 370"
          fill="none"
          stroke="#fff1dc"
          strokeOpacity="0.6"
          strokeWidth="0.7"
        />
        <g fill="#fff3df" opacity="0.28">
          <path d="M136 370C129 386 118 400 113 412H120C126 400 134 386 137.5 370Z" />
          <path d="M142 370C142 386 143 400 145 412H151C148 400 145 386 143.5 370Z" />
          <path d="M148.5 370C156 384 166 398 176 412H181C171 398 160 384 150 370Z" />
          <path d="M131 341C132 348 134 355 134 363L137 364C137 356 135 348 133.5 343Z" />
        </g>
      </g>
      <T x={33.4} y={349.8} w={72.5} size={10.2} weight={900} color="#f6efe2">
        NEW IN OUR
      </T>
      <T x={33.4} y={362.6} w={43} size={10.2} weight={900} color="#f6efe2">
        SHOPS
      </T>
      <T x={33.4} y={373.3} w={31} size={6.6} color="#dfe9df">
        and online.
      </T>
      <Box at={[33.2, 382.5, 37.2, 15.2]} r={7.6} fill="#f8ead9" />
      <T x={51.9} y={392.1} w={21} size={5.4} color="#26332c" middle>
        Look in
      </T>
    </Art>
  )
}

export const banners = (reader: string): Module[] => [
  { at: WAVES, art: <WavesBanner /> },
  { at: BLUE, art: <BlueBanner of={reader} /> },
  { at: GREEN, art: <GreenBanner /> },
]

/* ---------- Texts ---------- */

/** Title, text and button, as they stand in the email. 305 x 142. */
export function Letter({ small }: { small?: boolean }) {
  /* In the panel the lines are tiny and need to be lighter */
  const weight = small ? 300 : 400
  return (
    <>
      <T x={392.5} y={279.4} w={223} size={19.4} weight={small ? 360 : 400} middle>
        We wrote a short note that
      </T>
      <T x={392.5} y={299.4} w={91} size={19.4} weight={small ? 360 : 400} middle>
        says hello.
      </T>
      <T x={392.7} y={325} w={270} size={8.7} weight={weight} color="var(--s-text)" middle>
        Once a month we collect the stories we liked the most, and you
      </T>
      <T x={392.7} y={340.6} w={155} size={8.7} weight={weight} color="var(--s-text)" middle>
        can read them here in five minutes.
      </T>
      <Box
        at={[340.5, 358.3, 104.8, 27.5]}
        r={13.75}
        fill="#4b7efd"
      />
      <T x={392.9} y={375.6} w={60} size={10.2} weight={700} color="#fff" middle>
        Read it now
      </T>
    </>
  )
}
export const LETTER: Module["at"] = [240, 254, 305, 141.8]
export const TEXT = at(115, 76.5)
export const LetterModule = () => (
  <Art at={LETTER} size={[W, 76.5]}>
    <Box at={LETTER} r={7} fill="var(--s-module)" />
    <Letter small />
  </Art>
)

const PRODUCT = at(200, 119.7)
const twig = (x: number, y: number, turn: number, r: number) => (
  <ellipse
    key={`${x}-${y}`}
    cx={x}
    cy={y}
    rx={r}
    ry={r * 0.78}
    transform={`rotate(${turn} ${x} ${y})`}
  />
)
function ProductModule() {
  const { name, use } = useNames()
  return (
    <Art at={PRODUCT}>
      <defs>
        <linearGradient id={name("wall")} x2="1" y2="1">
          <stop offset="0" stopColor="#f3f3f3" />
          <stop offset="1" stopColor="#d9dadb" />
        </linearGradient>
        <linearGradient id={name("glass")} x2="0" y2="1">
          <stop offset="0" stopColor="#b5cad8" />
          <stop offset="0.35" stopColor="#7d9fb7" />
          <stop offset="1" stopColor="#2d516d" />
        </linearGradient>
        <linearGradient id={name("shine")} x2="1">
          <stop offset="0" stopColor="#0f2a3d" stopOpacity="0.55" />
          <stop offset="0.16" stopColor="#fff" stopOpacity="0.3" />
          <stop offset="0.4" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#0f2a3d" stopOpacity="0.5" />
        </linearGradient>
        <linearGradient id={name("cap")} x2="1">
          <stop offset="0" stopColor="#8d9397" />
          <stop offset="0.4" stopColor="#e2e4e6" />
          <stop offset="1" stopColor="#999ea3" />
        </linearGradient>
        <clipPath id={name("cut")}>
          <rect x="111" y="205.5" width="69.5" height="107" rx="2.5" />
        </clipPath>
      </defs>
      <Box at={PRODUCT} r={4.5} fill="#f3f3f1" />
      <g clipPath={use("cut")}>
        <Box at={[111, 205.5, 69.5, 107]} fill={use("wall")} />
        <path d="M111 307C134 302 158 303 180.5 304V313H111Z" fill="#fff" />
        <path d="M150 313C160 308 172 306 180.5 306V313Z" fill="#c3c6c9" />
        {/* a bowl behind the bottle, and two twigs */}
        <path
          d="M163 284H180.500V304H172C166 303 163 295 163 284Z"
          fill="#93a7b6"
        />
        <ellipse cx="177" cy="284" rx="14" ry="2.6" fill="#c9d5dd" />
        <g fill="none" stroke="#5a676b" strokeWidth="0.6">
          <path d="M140 209C152 216 164 222 181 244" />
          <path d="M111 296C118 290 126 292 134 303" />
        </g>
        <g fill="#4e5f63">
          {twig(144, 215, 60, 3.2)}
          {twig(153, 212, -30, 3)}
          {twig(152, 221, 70, 3.4)}
          {twig(163, 216, -30, 3.3)}
          {twig(162, 228, 60, 3.3)}
          {twig(173, 225, -20, 3.7)}
          {twig(170, 236, 60, 3.2)}
          {twig(178, 237, 0, 3.4)}
        </g>
        <g fill="#3a4a4e">
          {twig(114, 286, 50, 3.2)}
          {twig(119, 297, 20, 3)}
          {twig(122, 286, -20, 3.4)}
          {twig(129, 293, 10, 2.8)}
        </g>
        <ellipse cx="150" cy="305.5" rx="16" ry="1.6" fill="#26333c" opacity="0.4" />
        {/* the bottle */}
        <path
          d="M137 233.500C133 233 131.5 234 130.5 236.500L133 237C134 235.5 135.5 235.7 138 236H148.500V231.500H142Z"
          fill={use("cap")}
        />
        <Box at={[141.5, 231.5, 7, 8]} r={1} fill={use("cap")} />
        <Box at={[139.5, 238.5, 11, 7]} r={1.2} fill={use("cap")} />
        <path
          d="M141 245H149C151 249 158 249.5 158 255.500V301C158 304 156.5 305.5 154 305.500H136C133.5 305.5 132 304 132 301V255.500C132 249.5 139 249 141 245Z"
          fill={use("glass")}
        />
        <path
          d="M141 245H149C151 249 158 249.5 158 255.500V301C158 304 156.5 305.5 154 305.500H136C133.5 305.5 132 304 132 301V255.500C132 249.5 139 249 141 245Z"
          fill={use("shine")}
          stroke="#1d3a4e"
          strokeWidth="0.7"
        />
        <path d="M132 262H158" stroke="#17303f" strokeWidth="0.8" />
        <Box at={[137, 270, 16, 20]} r={1} fill="#eef3f6" />
        <path
          d="M145 273.500C147.3 276.6 148 278 148 279.300A3 3 0 0 1 142 279.300C142 278 142.7 276.6 145 273.500Z"
          fill="#3d6480"
        />
        <path d="M140.5 285H149.500M142.5 287.300H147.5" stroke="#7d97a8" strokeWidth="0.7" />
      </g>
      <T x={36} y={221.2} w={67} size={10.6} weight={800} color="#121212">
        MILD HAND
      </T>
      <T x={36} y={233.4} w={49} size={10.6} weight={800} color="#121212">
        LOTION
      </T>
      {(
        [
          [242.3, 54, "A light lotion for hands that"],
          [247.3, 57, "work a lot, soft from the first"],
          [252.3, 21, "drop on."],
        ] as const
      ).map(([y, w, words]) => (
        <T key={y} x={36} y={y} w={w} size={4.6} color="#2b2b2b" serif>
          {words}
        </T>
      ))}
      {[259.8, 267, 274.2].map((y, i) => (
        <g key={y}>
          <circle cx="38" cy={y} r="2.2" fill="#141414" />
          <path
            d={`M37 ${y + 0.1}L37.8 ${y + 0.9}L39.2 ${y - 0.8}`}
            fill="none"
            stroke="#fff"
            strokeWidth="0.6"
          />
          <T x={43} y={y + 1.5} w={54} size={4.6} color="#2b2b2b" serif>
            {
              [
                "Made with oats and olive oil",
                "No perfume and no colouring",
                "The bottle can be filled again",
              ][i]
            }
          </T>
        </g>
      ))}
      <Box at={[36, 286.3, 45.3, 13]} r={6.5} fill="#050505" />
      <T x={58.7} y={294.2} w={31.5} size={4.4} color="#fff" middle>
        TO THE SHOP
      </T>
    </Art>
  )
}

const COLUMNS = at(330.2, 81.3)
function ColumnsModule() {
  const columns = [
    {
      x: 33.4,
      title: [
        ["Plan your", 43.5],
        ["whole week ahead", 67.5],
      ],
      small: ["One list for all of it", 34],
      text: [
        ["Write down what matters and give", 64],
        ["every task a day that suits it well.", 63],
        ["What is left moves on by itself to", 66],
        ["Monday.", 14],
      ],
    },
    {
      x: 113.9,
      title: [
        ["Your friendly", 53.5],
        ["running partner", 59],
      ],
      small: ["Steps you can keep", 32],
      text: [
        ["Start slowly and add a little more", 57],
        ["each week. Short notes tell you when", 64],
        ["to rest and when to go on, and they", 61],
        ["stay with you all the way.", 36],
      ],
    },
  ] as const
  return (
    <Art at={COLUMNS}>
      <Box at={COLUMNS} r={4.5} fill="#e3dfff" />
      {columns.map(({ x, title, small, text }) => (
        <g key={x}>
          {title.map(([words, w], i) => (
            <T
              key={words}
              x={x}
              y={346.9 + i * 10}
              w={w}
              size={8.6}
              weight={700}
              color="#17162a"
            >
              {words}
            </T>
          ))}
          <T
            x={x}
            y={365.6}
            w={small[1]}
            size={3.8}
            weight={700}
            color="#17162a"
          >
            {small[0]}
          </T>
          {text.map(([words, w], i) => (
            <T
              key={words}
              x={x}
              y={376.2 + i * 5}
              w={w}
              size={3.9}
              color="#2a2840"
            >
              {words}
            </T>
          ))}
          <T x={x} y={401.8} w={17} size={4} weight={700} color="#17162a">
            Read on
          </T>
          <path
            d={`M${x} 402.700H${x + 17}`}
            stroke="#17162a"
            strokeWidth="0.4"
          />
        </g>
      ))}
    </Art>
  )
}

export const texts: Module[] = [
  { at: TEXT, art: <LetterModule /> },
  { at: PRODUCT, art: <ProductModule /> },
  { at: COLUMNS, art: <ColumnsModule /> },
]
