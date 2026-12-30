import { ArtDefs, ArtIcon, FloatingTile, Lines, Paper, useNames } from "./art"

/** The drawings of the two cards next to the demo, 196 x 237. */

function DropArea({
  x,
  y,
  w,
  h,
  r = 5,
}: {
  x: number
  y: number
  w: number
  h: number
  r?: number
}) {
  return (
    <>
      <rect
        x={x + 0.5}
        y={y + 0.5}
        width={w - 1}
        height={h - 1}
        rx={r}
        fill="var(--d-drop)"
        stroke="var(--d-drop-line)"
        strokeOpacity="0.5"
        strokeDasharray="2 2"
      />
      <ArtIcon
        name="arrowDown"
        x={x + w / 2}
        y={y + h / 2}
        size={12}
        color="var(--d-drop-ink)"
        weight={2.6}
      />
    </>
  )
}

/** An empty email with places for modules, and three parts to fill it with. */
export function NewEmailDrawing({ className }: { className?: string }) {
  const names = useNames()
  return (
    <svg
      viewBox="0 0 196 237"
      width="196"
      height="237"
      aria-hidden
      className={`drawing ${className ?? ""}`}
    >
      <ArtDefs names={names} />
      <Paper names={names} x={40} y={47} w={116} h={148} />
      <DropArea x={54} y={62} w={88} h={20} />
      <DropArea x={54} y={89} w={41} h={57} />
      <DropArea x={101} y={89} w={41} h={57} />
      <DropArea x={54} y={153} w={88} h={27} />
      <FloatingTile names={names} icon="text" x={148} y={53} />
      <FloatingTile names={names} icon="picture" x={46} y={113} />
      <FloatingTile names={names} icon="button" x={144} y={162} />
    </svg>
  )
}

/** A finished email, with more of them behind it. */
export function ReadyMadeModulesDrawing({ className }: { className?: string }) {
  const names = useNames()
  return (
    <svg
      viewBox="0 0 196 237"
      width="196"
      height="237"
      aria-hidden
      className={`drawing ${className ?? ""}`}
    >
      <ArtDefs names={names} />
      <Paper names={names} color="blue" x={75} y={32} w={97} h={128} r={22} />
      <Paper names={names} color="green" x={26} y={81} w={97} h={129} r={22} />
      <Paper names={names} x={40} y={47} w={116} h={148} />
      <Lines
        at={[
          [54, 65, 34],
          [54, 75, 44],
          [54, 85, 28],
          [54, 111, 80],
          [54, 121, 86],
          [54, 131, 72],
          [104, 157, 34],
          [104, 167, 38],
          [104, 177, 26],
        ]}
      />
      <FloatingTile names={names} icon="star" x={131} y={76} />
      <FloatingTile names={names} icon="picture" x={69} y={167} />
    </svg>
  )
}
