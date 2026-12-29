/** "in 40 seconds", "in 15 minutes" */
export function inTime(seconds = 60) {
  return seconds <= 90
    ? `in ${count(Math.max(1, Math.ceil(seconds)), "second")}`
    : `in ${count(Math.ceil(seconds / 60), "minute")}`
}

/** "1 user", "28 users" */
export const count = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`
