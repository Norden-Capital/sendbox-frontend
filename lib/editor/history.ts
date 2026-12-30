/** One thing that happened: what it is called, when, and how it was afterwards. */
export type Step<State, Name> = { state: State; name: Name; at: number }

/** Every step can be gone back to, not only the last one. */
export type History<State, Name> = {
  /** The first one is how it began. */
  steps: readonly Step<State, Name>[]
  /** Which step is shown. Those after it were undone. */
  now: number
  /** While the last step is still open, so that a word or a drag stays one step. */
  open?: string
}

/** More than anybody goes back, and it only takes memory for what is different. */
const mostSteps = 200

export const startHistory = <State, Name>(
  state: State,
  name: Name,
  at = Date.now()
): History<State, Name> => ({ steps: [{ state, name, at }], now: 0 })

export const stateNow = <State, Name>({ steps, now }: History<State, Name>) =>
  steps[now].state

/**
 * One more step. With a `key`, it joins the step before if that one had the same
 * key and is not older than `within` ms.
 */
export function record<State, Name>(
  history: History<State, Name>,
  state: State,
  name: Name,
  join?: { key: string; within?: number },
  at = Date.now()
): History<State, Name> {
  const { steps, now, open } = history
  const joins =
    join && open === join.key && at - steps[now].at <= (join.within ?? Infinity)
  const kept = steps
    .slice(0, joins ? now : now + 1)
    .concat({ state, name, at })
    .slice(-mostSteps - 1)
  return { steps: kept, now: kept.length - 1, open: join?.key }
}

/** Changes what is there without a step, for example what is selected. */
export const replaceNow = <State, Name>(
  history: History<State, Name>,
  state: State
): History<State, Name> => ({
  ...history,
  steps: history.steps.with(history.now, {
    ...history.steps[history.now],
    state,
  }),
})

/** Back or forward to any step. What comes after it is only gone with the next change. */
export const goTo = <State, Name>(
  { steps }: History<State, Name>,
  step: number
): History<State, Name> => ({
  steps,
  now: Math.min(Math.max(step, 0), steps.length - 1),
})

export const undo = <State, Name>(history: History<State, Name>) =>
  goTo(history, history.now - 1)

export const redo = <State, Name>(history: History<State, Name>) =>
  goTo(history, history.now + 1)
