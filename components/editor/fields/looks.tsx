"use client"

import { Hint } from "@/components/app/hint"
import { isDark } from "@/lib/editor/colors"
import {
  type ButtonLookName,
  buttonLooks,
  changeLookTo,
  colorOfSocial,
  makeSocialLook,
  nameOfLook,
  nameOfSocialLook,
  type SocialLookName,
  socialLooks,
} from "@/lib/editor/looks"
import type { ButtonLook, Color, SocialBlock, SocialNetwork } from "@/lib/email/model"
import { networks } from "@/lib/email/render"
import { cn } from "@/lib/utils"

import { editorCopy } from "../editorCopy"

/** Small drawings on the ground that the real thing stands on */
function Looks<Name extends string>({
  label,
  names,
  words,
  value,
  ground,
  across,
  onChange,
  draw,
}: {
  label: string
  names: readonly Name[]
  words: Record<Name, string>
  value: Name
  ground: Color
  across: string
  onChange: (name: Name) => void
  draw: (name: Name) => React.ReactNode
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("set-cells set-looks grid gap-2", across)}
    >
      {names.map((name) => (
        <Hint
          key={name}
          text={words[name]}
          aria-label={words[name]}
          aria-pressed={name === value}
          onClick={() => name !== value && onChange(name)}
          className="set-cell flex h-13 cursor-pointer items-center justify-center gap-1.25 rounded-[11px] shadow-[0_0_0_1px_var(--line)] outline-offset-6 outline-ring hover:shadow-[0_0_0_2px_var(--aim)] focus-visible:outline-2 aria-pressed:shadow-[0_0_0_2px_var(--dialog),0_0_0_4px_var(--ink)]"
          style={{ background: ground }}
          render={<button type="button" />}
        >
          {draw(name)}
        </Hint>
      ))}
    </div>
  )
}

const edge = (line?: { width: number; color: Color }) =>
  line && `${line.width}px solid ${line.color}`

export function ButtonLooks({
  label,
  look,
  ground,
  onChange,
}: {
  label: string
  look: ButtonLook
  ground: Color
  onChange: (name: ButtonLookName) => void
}) {
  return (
    <Looks
      label={label}
      names={buttonLooks}
      words={editorCopy.buttonLooks}
      value={nameOfLook(look)}
      ground={ground}
      across="grid-cols-4"
      onChange={onChange}
      draw={(name) => {
        const own = changeLookTo(name, look, ground)
        return (
          <span
            className="px-2.25 py-1.25 font-[Arial,sans-serif] text-[10.5px]/3.25 font-bold"
            style={{
              background: own.background,
              color: own.color,
              borderRadius: own.radius,
              border: edge(own.border),
              borderBottom: edge(own.edge ?? own.border),
              textDecoration: own.underline ? "underline" : undefined,
              textUnderlineOffset: own.underline ? 3 : undefined,
            }}
          >
            {editorCopy.parts.button}
          </span>
        )
      }}
    />
  )
}

/** The sign of a network in any color. It is the same picture as in the email. */
export function Sign({
  network,
  className,
}: {
  network: SocialNetwork
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "block bg-current mask-contain mask-center mask-no-repeat",
        className
      )}
      style={{ maskImage: `url(/email/social/${network}-dark.png)` }}
    />
  )
}

export function SocialLooks({
  label,
  block,
  ground,
  onChange,
}: {
  label: string
  block: SocialBlock
  ground: Color
  onChange: (name: SocialLookName) => void
}) {
  const color = colorOfSocial(block)
  const shown = [...block.networks.map(({ network }) => network), ...some]
    .filter((network, at, all) => all.indexOf(network) === at)
    .slice(0, 4)
  return (
    <Looks
      label={label}
      names={socialLooks}
      words={editorCopy.socialLooks}
      value={nameOfSocialLook(block)}
      ground={ground}
      across="grid-cols-3"
      onChange={onChange}
      draw={(name) => {
        const own = makeSocialLook(name, color)
        return shown.map((network) => {
          const shape = own.ownColors
            ? (networks[network].color as Color)
            : own.background
          const full = !own.look
          return (
            <span
              key={network}
              className="grid size-4.75 place-items-center"
              style={{
                background: full ? shape : undefined,
                border: own.look === "outline" ? `1.4px solid ${shape}` : undefined,
                color: full ? (shape && isDark(shape) ? "#fff" : "#161515") : own.color,
                borderRadius:
                  own.shape === "square" ? 0 : own.shape === "rounded" ? 5 : "50%",
              }}
            >
              <Sign network={network} className="size-2.75" />
            </span>
          )
        })
      }}
    />
  )
}

const some: SocialNetwork[] = ["x", "linkedin", "youtube", "instagram"]
