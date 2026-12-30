/** A link to a page, also if somebody left out the https. */
export function asLink(typed: string) {
  const text = typed.trim()
  if (/^[\w-]+(\.[\w-]+)+([/?#:]|$)/.test(text)) return asLink(`https://${text}`)
  try {
    const { protocol, hostname } = new URL(text)
    const whole = /^https?:$/.test(protocol) && /[^.]\.[^.]/.test(hostname)
    return whole && /^https?:\/\/\S+$/i.test(text) ? text : undefined
  } catch {
    return undefined
  }
}

/** The same for any link in an email: also an email address or a phone number. */
export function asAnyLink(typed: string) {
  const text = typed.trim()
  if (/^(mailto:)?[^\s@/?:]+@[^\s@/?]+\.[^\s@/?.]+(\?\S*)?$/i.test(text)) {
    return /^mailto:/i.test(text) ? text : `mailto:${text}`
  }
  const phone = text.replace(/^tel:/i, "").replace(/[\s()/-]/g, "")
  if (/^\+?\d{5,}$/.test(phone)) return `tel:${phone}`
  return asLink(text)
}

const sites = /^(www\.|m\.|music\.)?youtube(-nocookie)?\.com$/

/** The id inside any usual link to a YouTube video. */
export function youtubeId(link: string) {
  if (!URL.canParse(link)) return undefined
  const { hostname, pathname, searchParams } = new URL(link)
  const [first, second] = pathname.split("/").filter(Boolean)
  const id = /^(www\.)?youtu\.be$/.test(hostname)
    ? first
    : !sites.test(hostname)
      ? undefined
      : first === "watch"
        ? searchParams.get("v")
        : /^(shorts|embed|live|v)$/.test(first ?? "")
          ? second
          : undefined
  return id && /^[\w-]{11}$/.test(id) ? id : undefined
}
