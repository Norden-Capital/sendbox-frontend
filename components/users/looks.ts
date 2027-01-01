/** Blue, rose, green, sand, stone, gold, teal, lavender, orange, pink */
const colors = [
  "#bcc5d8",
  "#d3a29b",
  "#a9c4a0",
  "#cdbfae",
  "#a3a1ab",
  "#c9b36f",
  "#93b8bb",
  "#afa4cf",
  "#d8a47b",
  "#cba1ba",
]

/**
 * The color of somebody's badge and which of the ten shapes is on it. Always the
 * same for the same person, from the end of their id: 100 different looks.
 */
export function lookOf(id: string) {
  const n = parseInt(id.slice(-6), 16)
  return { color: colors[n % 10], shape: Math.floor(n / 10) % 10 }
}
