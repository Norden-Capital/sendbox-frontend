"use client"

import { Menu } from "@base-ui/react/menu"
import { useRef } from "react"

import { useFrame } from "@/components/app/frameContext"
import { Hint } from "@/components/app/hint"
import { AddIcon, MenuIcon, TrashIcon } from "@/components/icons/iconsaxLinear"
import type { SocialNetwork } from "@/lib/email/model"
import { networks } from "@/lib/email/render"
import { cn } from "@/lib/utils"

import { editorCopy } from "../editorCopy"
import { Sign } from "./looks"
import { iconButton } from "./rows"
import { useLink } from "./words"

const copy = editorCopy.items

/** Of one item, with the space below it. In px. */
const high = 52

const moved = <Item,>(list: readonly Item[], from: number, to: number) => {
  const next = [...list]
  next.splice(to, 0, ...next.splice(from, 1))
  return next
}

/** A list whose order can be changed, by dragging or with the arrow keys */
function Items<Item>({
  list,
  nameOf,
  onChange,
  children,
  add,
}: {
  list: readonly Item[]
  nameOf: (item: Item) => string
  /** `stroke` is the same while somebody drags. */
  onChange: (list: Item[], stroke?: string) => void
  children: (item: Item, change: (next: Item) => void) => React.ReactNode
  add: React.ReactNode
}) {
  const drag = useRef<{ from: number; now: number; y: number; stroke: string }>(
    undefined
  )
  const at = useRef(list)
  return (
    <div className="set-cells set-items grid gap-1.5">
      {list.map((item, index) => (
        // By its place: the handle that is dragged has to stay the same.
        <div
          key={index}
          className="set-item flex h-11.5 items-center rounded-xl bg-well pr-1 pl-0.5"
        >
          <button
            type="button"
            aria-label={copy.move(nameOf(item))}
            onPointerDown={(event) => {
              if (event.button) return
              event.currentTarget.setPointerCapture(event.pointerId)
              at.current = list
              drag.current = {
                from: index,
                now: index,
                y: event.clientY,
                stroke: `order ${event.timeStamp}`,
              }
            }}
            onPointerMove={({ clientY }) => {
              const { from, now, y, stroke } = drag.current ?? {}
              if (from === undefined || y === undefined) return
              const to = from + Math.round((clientY - y) / high)
              const next = Math.min(Math.max(to, 0), list.length - 1)
              if (next === now) return
              drag.current!.now = next
              onChange(moved(at.current as Item[], from, next), stroke)
            }}
            onLostPointerCapture={() => {
              drag.current = undefined
            }}
            onKeyDown={(event) => {
              const by = { ArrowUp: -1, ArrowDown: 1 }[event.key]
              if (!by) return
              event.preventDefault()
              const next = index + by
              if (next < 0 || next >= list.length) return
              onChange(moved(list, index, next))
              const items = event.currentTarget.parentElement!.parentElement!
              items.children[next].querySelector("button")?.focus()
            }}
            className="set-cell set-handle grid h-9 w-6 shrink-0 cursor-grab touch-none place-items-center rounded-md text-icon outline-ring focus-visible:outline-2 active:cursor-grabbing"
          >
            <MenuIcon className="size-4" />
          </button>
          {children(item, (next) => onChange(list.with(index, next)))}
          <Hint
            text={copy.remove}
            aria-label={copy.removeOne(nameOf(item))}
            onClick={() => onChange(list.toSpliced(index, 1))}
            className={iconButton}
            render={<button type="button" />}
          >
            <TrashIcon />
          </Hint>
        </div>
      ))}
      {add}
    </div>
  )
}

const addButton =
  "set-cell flex h-9 cursor-pointer items-center justify-center gap-1.75 rounded-xl text-[13.5px]/5 text-ink outline-ring hover:bg-hover focus-visible:outline-2 data-popup-open:bg-hover [&_svg]:size-4.5 [&_svg]:text-icon"

const line =
  "block w-full min-w-0 rounded-[5px] bg-transparent px-1 text-ellipsis outline-ring placeholder:text-muted-foreground focus-visible:outline-2"

function LinkLine({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (link: string) => void
}) {
  const { notWhole, props } = useLink(value, onChange)
  return (
    <input
      {...props}
      aria-label={label}
      aria-invalid={notWhole || undefined}
      title={notWhole ? editorCopy.link.notWhole : undefined}
      placeholder="https://"
      className={cn(
        line,
        "text-xs/4.25 text-muted-foreground aria-invalid:text-(--wrong)"
      )}
    />
  )
}

type MenuItem = { text: string; link: string }

export function MenuItems({
  list,
  onChange,
}: {
  list: readonly MenuItem[]
  onChange: (list: MenuItem[], stroke?: string) => void
}) {
  return (
    <Items
      list={list}
      nameOf={({ text }) => text || copy.unnamed}
      onChange={onChange}
      add={
        <button
          type="button"
          onClick={() => onChange([...list, { text: copy.newLink, link: "" }])}
          className={addButton}
        >
          <AddIcon />
          {copy.addLink}
        </button>
      }
    >
      {(item, change) => (
        <div className="set-cell set-lines min-w-0 flex-1">
          <input
            aria-label={copy.words}
            value={item.text}
            autoComplete="off"
            onChange={(event) => change({ ...item, text: event.target.value })}
            className={cn(line, "text-[13.5px]/4.75 text-ink")}
          />
          <LinkLine
            label={copy.linkOf(item.text || copy.unnamed)}
            value={item.link}
            onChange={(link) => change({ ...item, link })}
          />
        </div>
      )}
    </Items>
  )
}

type Network = { network: SocialNetwork; link: string }

const all = Object.keys(networks) as SocialNetwork[]

export function NetworkItems({
  list,
  onChange,
}: {
  list: readonly Network[]
  onChange: (list: Network[], stroke?: string) => void
}) {
  const { popups } = useFrame()
  const missing = all.filter((each) => !list.some(({ network }) => network === each))
  return (
    <Items
      list={list}
      nameOf={({ network }) => networks[network].name}
      onChange={onChange}
      add={
        !!missing.length && (
          <Menu.Root>
            <Menu.Trigger className={addButton}>
              <AddIcon />
              {copy.addNetwork}
            </Menu.Trigger>
            <Menu.Portal container={popups}>
              <Menu.Positioner sideOffset={4} className="z-50">
                <Menu.Popup className="flyout w-50 p-1.25">
                  {missing.map((network) => (
                    <Menu.Item
                      key={network}
                      onClick={() =>
                        onChange([...list, { network, link: `https://${network}.com` }])
                      }
                      className="flex h-9 cursor-pointer items-center gap-2.5 rounded-[9px] px-2.5 text-[13.5px]/5 outline-none data-highlighted:bg-hover data-highlighted:text-ink"
                    >
                      <Sign network={network} className="size-4" />
                      {networks[network].name}
                    </Menu.Item>
                  ))}
                </Menu.Popup>
              </Menu.Positioner>
            </Menu.Portal>
          </Menu.Root>
        )
      }
    >
      {(item, change) => {
        const { name } = networks[item.network]
        return (
          <>
            <Sign network={item.network} className="set-sign mx-1 size-4.25 shrink-0" />
            <div className="set-cell set-lines min-w-0 flex-1">
              <span className="block px-1 text-[13.5px]/4.75 text-ink">{name}</span>
              <LinkLine
                label={copy.linkOf(name)}
                value={item.link}
                // Without a link there would be no sign in the email.
                onChange={(link) => link && change({ ...item, link })}
              />
            </div>
          </>
        )
      }}
    </Items>
  )
}
