type Zone = { id: string; text: string }

/** Cities that browsers still have under an old name. */
const newNames: Record<string, string> = {
  Calcutta: "Kolkata",
  Godthab: "Nuuk",
  Katmandu: "Kathmandu",
  Kiev: "Kyiv",
  Rangoon: "Yangon",
  Saigon: "Ho Chi Minh City",
}

/**
 * Every time zone this browser knows, by part of the world, with how far its
 * clock is from UTC at this moment: "Toronto (UTC−05:00)".
 *
 * @param saved is always in the list: another browser may name it differently
 */
export function timeZones(now: number, saved: string | null) {
  const ids = new Set(Intl.supportedValuesOf("timeZone"))
  if (saved) ids.add(saved)

  const parts: Record<string, Zone[]> = {}
  for (const id of ids) {
    const [part, ...places] = id.replaceAll("_", " ").split("/")
    const place = places.reverse().join(", ") || part
    const name = newNames[place] ?? place
    ;(parts[part] ??= []).push({ id, text: `${name} (${offset(id, now)})` })
  }
  return Object.entries(parts)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([part, zones]) => ({
      part,
      zones: zones.sort((a, b) => a.text.localeCompare(b.text)),
    }))
}

function offset(timeZone: string, now: number) {
  try {
    const name = new Intl.DateTimeFormat("en", {
      timeZone,
      timeZoneName: "longOffset",
    })
      .formatToParts(now)
      .find(({ type }) => type === "timeZoneName")?.value
    return (name ?? "UTC").replace("GMT", "UTC").replace("-", "−")
  } catch {
    // Saved with a browser that knows more zones than this one.
    return "UTC"
  }
}
