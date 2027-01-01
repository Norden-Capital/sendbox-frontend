/** "in 40 seconds", "in 15 minutes", "in 3 hours" */
export function inTime(seconds = 60) {
  if (seconds <= 90) return `in ${count(Math.max(1, Math.ceil(seconds)), "second")}`
  const minutes = Math.ceil(seconds / 60)
  return minutes <= 90
    ? `in ${count(minutes, "minute")}`
    : `in ${count(Math.ceil(minutes / 60), "hour")}`
}

/** "1 user", "28 users" */
export const count = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`
