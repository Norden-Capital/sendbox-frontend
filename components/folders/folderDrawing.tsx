import { EmailFrame, screens } from "@/components/emails/emailFrame"
import { useFrameTurn } from "@/components/emails/useFrameTurn"
import type { Email } from "@/lib/email/model"
import { cn } from "@/lib/utils"

/** As drawn. On the page it is as wide as a card. */
const width = 250
const height = 176
const view = `0 0 ${width} ${height}`

/** From the left, a curve leads down to the lower part at the right. */
const edge = "H106C119 52 125 56 131 62.5L138 69.5C144 75 150 77 160 77H250"
const front = `M0 52${edge}V147A29 29 0 0 1 221 176H29A29 29 0 0 1 0 147Z`

/** The email on the first paper, a breath wider than it: no white line at its edge */
const mail = { width: 209.5, height: 108 }

const Stop = ({ at, color }: { at?: number; color: string }) => (
  <stop offset={at} style={{ stopColor: `var(--f-${color})` }} />
)

/**
 * The folder: our own drawing, in layers from back to front, so that app/folders.css
 * can open it. Light, dark and every color are one drawing.
 */
export function FolderDrawing({
  id,
  emails,
  email,
}: {
  id: string
  /** How many are in it: there is a paper for each, up to three. */
  emails: number
  /** The last changed of them, once it is there */
  email?: { name: string; content: Email }
}) {
  const own = (part: string) => `${part}-${id}`
  const from = (part: string) => `url(#${own(part)})`
  return (
    <div aria-hidden className="folderBody">
      <span className="folderShadow" />
      <svg viewBox={view}>
        <defs>
          <clipPath id={own("outline")}>
            <rect width={width} height={height} rx="29" />
          </clipPath>
          <linearGradient id={own("back")} x2="0" y2=".5">
            <Stop color="back-1" />
            <Stop at={1} color="back-2" />
          </linearGradient>
          <linearGradient id={own("rim")} x2="0" y2="1">
            <Stop color="rim" />
            <Stop at={0.45} color="edge" />
            <Stop at={1} color="edge" />
          </linearGradient>
          <filter id={own("soft")} x="-5%" y="-5%" width="110%" height="110%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
        </defs>
        <g clipPath={from("outline")}>
          <rect width={width} height={height} fill={from("back")} />
          <rect
            x="-6"
            y="-6"
            width={width + 12}
            height={height + 12}
            rx="34"
            fill="none"
            strokeWidth="12"
            filter={from("soft")}
            opacity=".7"
            style={{ stroke: "var(--f-deep)" }}
          />
        </g>
        <rect
          x=".5"
          y=".5"
          width={width - 1}
          height={height - 1}
          rx="28.5"
          fill="none"
          stroke={from("rim")}
        />
      </svg>
      <span data-light className="folderEdge" />
      <span className="folderInside" />
      {emails > 2 && <Paper side="right" />}
      {emails > 1 && <Paper side="left" />}
      {emails > 0 && <Paper side="mail">{email && <Mail {...email} />}</Paper>}
      <div className="folderFront">
        <svg viewBox={view}>
          <defs>
            <linearGradient id={own("front")} x1=".35" y1="0" x2=".62" y2="1">
              <Stop color="front-1" />
              <Stop at={0.2} color="front-2" />
              <Stop at={1} color="front-3" />
            </linearGradient>
            <linearGradient
              id={own("sheen")}
              gradientUnits="userSpaceOnUse"
              x1="168"
              y1="46"
              x2="158"
              y2="98"
            >
              <Stop color="sheen" />
              <stop
                offset="1"
                style={{ stopColor: "var(--f-sheen)", stopOpacity: 0 }}
              />
            </linearGradient>
            <filter id={own("cast")} x="-10%" y="-20%" width="120%" height="130%">
              <feDropShadow
                dx="0"
                dy="-2.5"
                stdDeviation="4.5"
                style={{ floodColor: "var(--f-cast)" }}
              />
            </filter>
            <clipPath id={own("lower")}>
              <rect y="24" width={width} height={height - 24} rx="29" />
            </clipPath>
          </defs>
          <g clipPath={from("lower")}>
            <path d={front} fill={from("front")} filter={from("cast")} />
            <path d={front} fill={from("sheen")} />
            <path d={front} fill="none" style={{ stroke: "var(--f-edge)" }} />
            <path
              d={`M0 52${edge}`}
              transform="translate(0 .8)"
              fill="none"
              strokeWidth="1.6"
              style={{ stroke: "var(--f-lip)" }}
            />
          </g>
        </svg>
        <span data-light className="folderSpot" />
      </div>
      <span data-light data-low className="folderEdge" />
    </div>
  )
}

function Paper({
  side,
  children,
}: {
  side: "left" | "right" | "mail"
  children?: React.ReactNode
}) {
  return (
    <div data-paper={side} className="folderPaper">
      <div>{children}</div>
    </div>
  )
}

/** A frame is heavy, so it is only there near the screen, like on the cards. */
function Mail({ name, content }: { name: string; content: Email }) {
  const { ref, stage, arrived } = useFrameTurn<HTMLDivElement>(1)
  const { shown } = screens.computer
  return (
    <div
      ref={ref}
      className={cn(
        "size-full transition-opacity duration-300",
        // Not quite 0: see emailCard.tsx.
        stage !== "loaded" && "opacity-[0.01]"
      )}
    >
      {stage !== "waiting" && (
        <EmailFrame
          small
          email={content}
          title={name}
          screen="computer"
          scale={`calc(var(--card) * ${mail.width / width / shown})`}
          height={Math.ceil((mail.height * shown) / mail.width)}
          onHeight={arrived}
        />
      )}
    </div>
  )
}
