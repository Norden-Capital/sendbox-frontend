/**
 * Plays the demo of the builder in a loop of 19.3 seconds. Every part has one
 * animation of the same length, so they cannot drift apart, and only place,
 * size, turn and opacity change. It rests while it is off screen and does not
 * play at all for people who asked for less motion.
 */
const LOOP = 19.3
const GRID = [585, 443]

type State = {
  x: number
  y: number
  turn: number
  scale: number
  opacity: number
}
/** From this second to that second it goes to this state. In between it stays. */
type Move = [from: number, to: number, state: Partial<State>, ease?: string]
type Track = { start?: Partial<State>; moves: Move[] }

const REST: State = { x: 0, y: 0, turn: 0, scale: 1, opacity: 1 }
const EVEN = "linear"
const SOFT = "cubic-bezier(0.4, 0.2, 0.7, 0.95)"
const SMOOTH = "cubic-bezier(0.45, 0, 0.55, 1)"
const OUT = "cubic-bezier(0.2, 0.7, 0.3, 1)"
const hidden = { opacity: 0 }
const shown = { opacity: 1 }

/**
 * The three times a module is dragged into the email, in seconds: the hand
 * leaves for the list, is on the row, presses; the modules start to come; the
 * hand leaves for the module, lifts it, carries it, lets go; the real one
 * starts to grow; the hand is seen again, reaches the arrow, presses it.
 */
const TURNS = [
  { list: 1.5, row: 2.15, open: 2.42, pop: 2.56, leave: 3.55, lift: 4.12, carry: 4.29, drop: 5.27, grow: 5.52, seen: 5.7, back: 7.15, press: 7.3 },
  { list: 7.52, row: 8.38, open: 8.54, pop: 8.69, leave: 9.16, lift: 9.42, carry: 9.55, drop: 10.56, grow: 10.64, seen: 11, back: 12.05, press: 12.25 },
  { list: 12.54, row: 13.27, open: 13.39, pop: 13.52, leave: 14.05, lift: 14.52, carry: 14.7, drop: 15.54, grow: 15.6, seen: 16.2, back: 17.68, press: 17.74 },
]
const OPEN = 1
const CLOSE = 17.8

/** Where the hand is on the row, where it holds the module, how far it goes. */
const DRAGS = [
  { on: [59, 141], hold: [108, 189], x: 285, y: -115, from: [309, 224] },
  { on: [85, 207], hold: [100, 221], x: 285, y: -143, from: [292, 214] },
  { on: [68, 192], hold: [103, 111], x: 285, y: 135, from: [265, 273] },
]

function hand(): Track {
  const moves: Move[] = [[0, 0.97, { x: 33, y: 42 }, SMOOTH]]
  const go = (from: number, to: number, [x, y]: number[], ease = SMOOTH) =>
    moves.push([from, to, { x, y }, ease])
  const press = (at: number) => {
    moves.push([at - 0.06, at, { scale: 0.88 }, OUT])
    moves.push([at + 0.02, at + 0.14, { scale: 1 }, OUT])
  }

  press(OPEN + 0.04)
  TURNS.forEach((at, turn) => {
    const { on, hold, x, y, from } = DRAGS[turn]
    go(at.list, at.row, on)
    press(at.open)
    go(at.leave, at.lift, hold)
    go(at.carry, at.drop, [hold[0] + x, hold[1] + y], SOFT)
    /* It is gone while the module takes its place, then comes back lower */
    moves.push([at.drop + 0.04, at.drop + 0.16, hidden])
    moves.push([at.drop + 0.17, at.drop + 0.17, { x: from[0], y: from[1] }])
    const goal = turn < 2 ? [31, 89] : [28, 37]
    const part = turn < 2 ? 0.16 : 0.18
    const near = part / (at.back - at.seen)
    moves.push([
      at.seen,
      at.seen + part,
      {
        x: from[0] + (goal[0] - from[0]) * near,
        y: from[1] + (goal[1] - from[1]) * near,
        opacity: 1,
      },
    ])
    go(at.seen + part, at.back, goal, EVEN)
    if (turn < 2) go(at.press - 0.12, at.press - 0.07, [31, 99])
    press(at.press)
  })
  moves.push([CLOSE + 0.12, CLOSE + 0.44, { x: 71, y: 36, opacity: 0 }, EVEN])
  return { start: { x: 158.5, y: 199 }, moves }
}

/** The open hand and the closed one change places while something is held. */
const closedHand = (closed: boolean): Track => ({
  start: closed ? hidden : shown,
  moves: TURNS.flatMap(({ lift, drop }): Move[] => [
    [lift, lift, closed ? shown : hidden],
    [drop + 0.17, drop + 0.17, closed ? hidden : shown],
  ]),
})

/** The middle of the rows in the list, from its first group to the last one needed. */
const ROWS = [95.3, 112.3, 139.4, 156.3, 173.2, 190.1, 207]

/** The dark strip jumps to the row under the hand. */
function hover(): Track {
  const moves: Move[] = []
  TURNS.forEach(({ list, row, open }, turn) => {
    const from = turn ? 99 : 42
    const { on } = DRAGS[turn]
    let last = -1
    if (turn) {
      const before = TURNS[turn - 1].press + 0.1
      moves.push([before, before, { opacity: 1, y: 0 }])
      last = 0
    }
    for (let step = 0; step <= 40; step++) {
      const at = list + ((row - list) * step) / 40
      const y = from + ((on[1] - from) * (1 - Math.cos((Math.PI * step) / 40))) / 2
      const under = ROWS.findIndex((middle) => Math.abs(y - 0.8 - middle) <= 8.5)
      if (under < 0 || under === last) continue
      moves.push([at, at, { y: ROWS[under] - ROWS[0] }])
      moves.push([at, at + 0.01, shown])
      last = under
    }
    moves.push([open + 0.1, open + 0.1, hidden])
  })
  return { start: hidden, moves }
}

/** An area makes room: a little too far, then back. */
const slide = (at: number, from: number, to: number): Move[] => [
  [at, at + 0.42, { y: to + Math.sign(to - from) * 2 }, "cubic-bezier(0.4, 0, 0.4, 1)"],
  [at + 0.42, at + 0.68, { y: to }, SMOOTH],
]

function tracks(): Record<string, Track> {
  const [one, two, three] = TURNS
  const up = -57.6
  const down = 20.4
  const all: Record<string, Track> = {
    hand: hand(),
    point: closedHand(false),
    hold: closedHand(true),
    hover: hover(),
    strip: {
      moves: [
        [OPEN + 0.08, OPEN + 0.2, hidden],
        [CLOSE + 0.2, CLOSE + 0.3, shown],
      ],
    },
    panel: {
      start: { scale: 0.19, opacity: 0 },
      moves: [
        [OPEN + 0.04, OPEN + 0.09, shown],
        [OPEN + 0.09, OPEN + 0.38, { scale: 1 }, OUT],
        [CLOSE - 0.2, CLOSE - 0.09, { scale: 1.018 }, SMOOTH],
        [CLOSE, CLOSE + 0.24, { scale: 0.19 }, "cubic-bezier(0.5, 0, 0.8, 0.6)"],
        [CLOSE + 0.24, CLOSE + 0.29, hidden],
      ],
    },
    email: {
      moves: [
        [OPEN + 0.05, OPEN + 0.58, { x: 85 }, SMOOTH],
        [CLOSE + 0.02, CLOSE + 0.58, { x: 0 }, SMOOTH],
      ],
    },
    list: {
      moves: TURNS.flatMap(({ open, press }, turn): Move[] => [
        [open + 0.04, open + 0.12, hidden],
        ...(turn < 2 ? ([[press + 0.04, press + 0.14, shown]] as Move[]) : []),
      ]),
    },
    words1: { moves: [[one.drop - 0.22, one.drop - 0.06, hidden]] },
    words2: { moves: [[two.drop - 0.3, two.drop - 0.14, hidden]] },
    area1: { moves: [[one.drop + 0.06, one.drop + 0.2, hidden]] },
    area2: {
      moves: [
        ...slide(one.grow, 0, up),
        [two.drop + 0.04, two.drop + 0.16, hidden],
      ],
    },
    area3: {
      moves: [
        ...slide(one.grow, 0, up),
        ...slide(two.grow, up, down),
        [three.drop + 0.08, three.drop + 0.2, hidden],
      ],
    },
    area4: {
      moves: [
        ...slide(one.grow, 0, up),
        ...slide(two.grow, up, down),
        [three.drop + 0.08, three.drop + 0.2, hidden],
      ],
    },
  }

  TURNS.forEach(({ open, lift, carry, drop, grow, press }, turn) => {
    const { x, y } = DRAGS[turn]
    all[`page${turn + 1}`] = {
      start: hidden,
      moves: [
        [open + 0.04, open + 0.12, shown],
        ...(turn < 2 ? ([[press + 0.04, press + 0.12, hidden]] as Move[]) : []),
      ],
    }
    all[`ghost${turn + 1}`] = {
      start: hidden,
      moves: [
        [lift, lift, shown],
        [lift, carry, { turn: -1.4, scale: 1.035 }, SMOOTH],
        [carry, drop, { x, y, turn: -2.2, scale: 1.065 }, SOFT],
        [drop, drop + 0.2, { opacity: 0, scale: 1.1 }],
      ],
    }
    all[`done${turn + 1}`] = {
      start: { scale: 0.66, opacity: 0 },
      moves: [
        [grow, grow + 0.28, { scale: 0.88, opacity: 1 }, EVEN],
        [grow + 0.28, grow + 0.5, { scale: 1 }, OUT],
      ],
    }
  })
  return all
}

/** The modules of an opened category come up one after another. */
function popIn(turn: number, index: number): Track {
  const at = TURNS[turn - 1].pop + index * 0.17
  return {
    start: { opacity: 0, scale: 0.02 },
    moves: [
      [at, at, shown],
      [at, at + 0.19, { scale: 1.04 }, EVEN],
      [at + 0.19, at + 0.34, { scale: 1 }, SMOOTH],
    ],
  }
}

function keyframes({ start, moves }: Track): Keyframe[] {
  let state: State = { ...REST, ...start }
  const frame = (at: number, easing = "linear"): Keyframe => ({
    offset: Math.min(at / LOOP, 1),
    easing,
    opacity: state.opacity,
    transform: `translate(${state.x}px, ${state.y}px) rotate(${state.turn}deg) scale(${state.scale})`,
  })
  const frames = [frame(0)]
  for (const [from, to, next, ease] of moves) {
    frames.push(frame(from, ease))
    state = { ...state, ...next }
    frames.push(frame(to))
  }
  frames.push(frame(LOOP))
  return frames
}

/** Starts the demo inside `stage`. Returns what stops it. */
export function playModuleStory(stage: HTMLElement) {
  const box = stage.parentElement!
  const fit = new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = box
    const scale = Math.min(width / GRID[0], height / GRID[1])
    const [left, top] = [(width - GRID[0] * scale) / 2, (height - GRID[1] * scale) / 2]
    stage.style.transform = `translate(${left}px, ${top}px) scale(${scale})`
    stage.style.visibility = "visible"
  })
  fit.observe(box)

  const calm = window.matchMedia("(prefers-reduced-motion: reduce)")
  let animations: Animation[] = []
  let time = 0
  let visible = false

  const rest = () => {
    if (animations.length) time = Number(animations[0].currentTime ?? 0)
    animations.forEach((animation) => animation.pause())
  }
  const play = () => {
    if (calm.matches) return
    if (!animations.length) {
      const all = tracks()
      stage.querySelectorAll<HTMLElement>("[data-part]").forEach((part) => {
        const [name, turn, index] = part.dataset.part!.split("-")
        const track =
          name === "module" ? popIn(Number(turn), Number(index)) : all[name]
        if (!track) return
        animations.push(
          part.animate(keyframes(track), {
            duration: LOOP * 1000,
            iterations: Infinity,
          })
        )
      })
    }
    /* All of them from the same moment */
    animations.forEach((animation) => {
      animation.currentTime = time
      animation.play()
    })
  }
  const stop = () => {
    animations.forEach((animation) => animation.cancel())
    animations = []
    time = 0
  }

  const sight = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) play()
    else rest()
  })
  sight.observe(box)
  const change = () => {
    stop()
    if (visible) play()
  }
  calm.addEventListener("change", change)

  return () => {
    fit.disconnect()
    sight.disconnect()
    calm.removeEventListener("change", change)
    stop()
  }
}
