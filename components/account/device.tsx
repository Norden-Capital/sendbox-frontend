import { IpAddress } from "@/components/app/ipAddress"

import { accountCopy } from "./accountCopy"

/** The first that fits counts: most browsers also name the ones they come from. */
const browsers: [RegExp, string][] = [
  [/Edg/, "Edge"],
  [/OPR|Opera/, "Opera"],
  [/SamsungBrowser/, "Samsung Internet"],
  [/Firefox|FxiOS/, "Firefox"],
  [/Chrome|CriOS/, "Chrome"],
  [/Safari/, "Safari"],
]

const systems: [RegExp, string][] = [
  [/iPhone/, "iPhone"],
  [/iPad/, "iPad"],
  [/Android/, "Android"],
  [/Windows/, "Windows"],
  [/CrOS/, "ChromeOS"],
  [/Mac OS X|Macintosh/, "Mac"],
  [/Linux/, "Linux"],
]

const find = (list: [RegExp, string][], text: string) =>
  list.find(([pattern]) => pattern.test(text))?.[1]

/** "Safari on iPhone", from what the browser says about itself. */
export function deviceName(userAgent: string | null) {
  const browser = find(browsers, userAgent ?? "")
  const system = find(systems, userAgent ?? "")
  if (browser && system) return accountCopy.deviceName(browser, system)
  return browser ?? system ?? accountCopy.unknownDevice
}

export const isMobile = (userAgent: string | null) =>
  /iPhone|iPad|Android/.test(userAgent ?? "")

/** A text with the IP address behind it, or below it when that is a long one. */
export function TextWithIp({ text, ip }: { text: string; ip: string | null }) {
  if (!ip) return text
  return (
    <>
      {text}
      {ip.includes(":") ? <br /> : " · "}
      <IpAddress>{ip}</IpAddress>
    </>
  )
}
