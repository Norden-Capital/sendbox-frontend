import { wallSettings } from "./wallSettings"

export type Push = ReturnType<typeof createPush>

/** Below this many px nothing can be seen, and the wall counts as settled. */
const NOTHING = 0.1

/**
 * What a moving mouse does to the wall, at evenly spaced points over the panel:
 * the emails are pushed along with it and smeared in the same direction. All
 * sizes and positions in px, from the top left of the panel.
 */
export function createPush(width: number, height: number) {
  const {
    limit, strength, most, radius, startSpeed, fullSpeed, halfSpeed,
    settle, delay, smear, smearSettle, spacing,
  } = wallSettings.push
  const columns = Math.ceil(width / spacing)
  const rows = Math.ceil(height / spacing)
  const count = columns * rows
  /** Push right and down, then smear right and down, for each point, row by row. */
  const values = new Float32Array(count * 4)
  /** What the push is heading for, before its limit. Right and down. */
  const force = new Float32Array(count * 2)
  let active = false
  /** Of the mouse, per second, evened out over a few frames. */
  let speedX = 0
  let speedY = 0

  /** Pushes the points around one short step of the mouse. */
  function step(
    x: number, y: number, dx: number, dy: number, power: number, goal: number
  ) {
    const length = Math.hypot(dx, dy)
    const firstColumn = Math.max(0, Math.ceil((x - radius) / spacing - 0.5))
    const lastColumn = Math.min(columns - 1, (x + radius) / spacing - 0.5)
    const firstRow = Math.max(0, Math.ceil((y - radius) / spacing - 0.5))
    const lastRow = Math.min(rows - 1, (y + radius) / spacing - 0.5)
    for (let row = firstRow; row <= lastRow; row++) {
      for (let column = firstColumn; column <= lastColumn; column++) {
        const away =
          Math.hypot((column + 0.5) * spacing - x, (row + 0.5) * spacing - y) /
          radius
        if (away >= 1) continue
        // Each step covers part of what is left to the most it can be, so it
        // never passes that, however fast the mouse is.
        const near = (1 - away * away) ** 2
        const pushed = strength * power * near * length
        const part = 1 - Math.exp(-pushed)
        const point = row * columns + column
        const right = dx / length
        const down = dy / length
        const f = point * 2
        force[f] += (right * goal - force[f]) * part
        force[f + 1] += (down * goal - force[f + 1]) * part
        // The streaks stay closer to the way of the mouse than the push.
        const streak = 1 - Math.exp(-pushed * near)
        const v = point * 4
        values[v + 2] += (right * smear - values[v + 2]) * streak
        values[v + 3] += (down * smear - values[v + 3]) * streak
      }
    }
  }

  return {
    columns,
    rows,
    values,
    /** False once everything is back in place. */
    get active() {
      return active
    },

    /**
     * The mouse went from one place to another during this frame. Slow movement
     * does nothing. In short steps, since a fast mouse goes far in one frame.
     */
    move(
      fromX: number, fromY: number, toX: number, toY: number, seconds: number
    ) {
      const dx = toX - fromX
      const dy = toY - fromY
      const newer = 1 - Math.exp(-seconds / 0.05)
      speedX += (dx / seconds - speedX) * newer
      speedY += (dy / seconds - speedY) * newer
      const steps = Math.ceil(Math.hypot(dx, dy) / (spacing / 2))
      const speed = Math.hypot(speedX, speedY)
      const power = between(startSpeed, fullSpeed, speed)
      const goal = (most * speed) / (speed + halfSpeed)
      if (!steps || !power) return
      for (let i = 0; i < steps; i++) {
        const at = (i + 0.5) / steps
        step(
          fromX + dx * at, fromY + dy * at, dx / steps, dy / steps, power, goal
        )
      }
      active = true
    },

    /** The mouse left: its next movement starts anew. */
    forgetSpeed() {
      speedX = speedY = 0
    },

    /** Lets everything flow back. Any frame rate gives the same result. */
    settle(seconds: number) {
      active = false
      const keepForce = Math.exp(-seconds / settle)
      const keepSmear = Math.exp(-seconds / smearSettle)
      const closer = 1 - Math.exp(-seconds / delay)
      for (let i = 0; i < count; i++) {
        const f = i * 2
        const v = i * 4
        const size = Math.hypot(force[f], force[f + 1])
        // Strong forces all end up close to the limit, so the wall first holds
        // and then lets go.
        const shown = size ? (limit * Math.tanh(size)) / size : 0
        values[v] += (force[f] * shown - values[v]) * closer
        values[v + 1] += (force[f + 1] * shown - values[v + 1]) * closer
        force[f] *= keepForce
        force[f + 1] *= keepForce
        values[v + 2] *= keepSmear
        values[v + 3] *= keepSmear
        active ||=
          size * limit > NOTHING ||
          Math.hypot(values[v], values[v + 1]) > NOTHING
      }
      if (!active) this.clear()
    },

    clear() {
      values.fill(0)
      force.fill(0)
      active = false
    },
  }
}

/** 0 up to `low`, 1 from `high`, and a soft change in between. */
function between(low: number, high: number, value: number) {
  const t = Math.min(Math.max((value - low) / (high - low), 0), 1)
  return t * t * (3 - 2 * t)
}
