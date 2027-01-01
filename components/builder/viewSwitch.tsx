"use client"

import { useRef } from "react"

import { useFrame } from "@/components/app/frameContext"
import { Hint } from "@/components/app/hint"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { builderCopy as copy } from "./builderCopy"
import { type Device, type DeviceKind, devices } from "./devices"
import { DesktopIcon, DownIcon, HtmlIcon, MobileIcon, TabletIcon } from "./switchIcons"

const kinds = [
  { kind: "desktop", Icon: DesktopIcon },
  { kind: "tablet", Icon: TabletIcon },
  { kind: "mobile", Icon: MobileIcon },
] as const

const textOf = ({ name, width }: Device) =>
  width ? `${name}, ${copy.width(width)}` : name

/**
 * On which device the email is seen, and whether its HTML lies beside it. One outline
 * lies around the button of the device, and moves from one to the next. The button of
 * the HTML has its own: see app/playground.css.
 */
export function ViewSwitch({
  kind,
  chosen,
  html,
  canOpenHtml,
  onDevice,
  onHtml,
}: {
  kind: DeviceKind
  /** The device of each kind */
  chosen: Record<DeviceKind, Device>
  /** Whether the HTML is open */
  html: boolean
  /** Not before there is an email */
  canOpenHtml: boolean
  onDevice: (kind: DeviceKind, device: Device) => void
  onHtml: (html: boolean) => void
}) {
  const { popups } = useFrame()
  const all = useRef<HTMLDivElement>(null)
  return (
    <div className="view-switch" data-seen={kind}>
      <div ref={all} role="group" aria-label={copy.kinds.label} className="button-box">
        {kinds.map(({ kind: own, Icon }) => (
          <Hint
            key={own}
            text={`${copy.kinds[own]}: ${textOf(chosen[own])}`}
            side="bottom"
            aria-label={`${copy.kinds[own]}: ${textOf(chosen[own])}`}
            aria-pressed={own === kind}
            onClick={() => onDevice(own, chosen[own])}
            className="box-button"
            render={<button type="button" />}
          >
            <Icon />
          </Hint>
        ))}
        <Select<Device>
          value={chosen[kind]}
          itemToStringLabel={textOf}
          onValueChange={(next) => next && onDevice(kind, next)}
        >
          <SelectTrigger aria-label={copy.device} className="box-button">
            <SelectValue className="sr-only" />
            <DownIcon />
          </SelectTrigger>
          <SelectContent
            container={popups}
            anchor={all}
            sideOffset={8}
            className="w-54"
          >
            {devices[kind].map((each) => (
              <SelectItem key={each.name} value={each}>
                <span className="truncate">{each.name}</span>
                {each.width && (
                  <span className="text-muted-foreground tabular-nums">
                    {" "}
                    {copy.width(each.width)}
                  </span>
                )}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="button-box">
        <Hint
          text={copy.html}
          side="bottom"
          aria-label={copy.html}
          aria-pressed={html}
          onClick={() => onHtml(!html)}
          className="box-button outlined"
          render={<button type="button" disabled={!canOpenHtml} />}
        >
          <HtmlIcon />
        </Hint>
      </div>
      <span aria-hidden className="view-outline" />
    </div>
  )
}
