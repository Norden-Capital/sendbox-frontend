"use client"

import Link from "next/link"
import { useEffect, useLayoutEffect, useRef, useState } from "react"

import { dialogButton } from "@/components/app/dialog"
import { Hint } from "@/components/app/hint"
import { PageHeading } from "@/components/app/pageHeading"
import { QueryLink } from "@/components/app/queryLink"
import { useQuery } from "@/components/app/useQuery"
import { ArrowLeft2Icon } from "@/components/icons/iconsax"
import {
  type ReadyMade,
  readyMade,
  readyMadeAsEmail,
  readyMadeCategories,
  type ReadyMadeCategory,
} from "@/lib/email/modules/readyMade"
import { cn } from "@/lib/utils"

import { cardButton, cardLink, EmailCard } from "./emailCard"
import { familyColors } from "./emailColors"
import { EmailPreview } from "./emailPreview"
import { EmailRow } from "./emailRow"
import { emailsCopy } from "./emailsCopy"
import { emailAlone, emailsPages, newEmail, preBuiltQuery } from "./emailsPages"
import { fits, searchPreBuilt, usePreBuiltSearch } from "./preBuiltSearch"
import { cardGrid, useCardWidth } from "./useCardWidth"
import { notePlace } from "./wayBack"

const copy = emailsCopy.preBuilt

type Card = { ready: ReadyMade; email: ReturnType<typeof readyMadeAsEmail> }

/** Made once, so that no card draws its email again without a reason. */
const cards: Card[] = readyMade.map((ready) => ({
  ready,
  email: readyMadeAsEmail(ready),
}))

/** How high the colored part is: most sections of the kind fit in it. */
const heights: Record<ReadyMadeCategory, number> = {
  full: 236,
  header: 116,
  hero: 300,
  body: 260,
  cta: 200,
  products: 236,
  quote: 190,
  footer: 180,
}

/**
 * All ready-made emails and sections, a row for each kind. The address says when
 * it is one kind only, and which one is shown in full.
 */
export function PreBuiltEmails() {
  const [query] = useQuery()
  const search = usePreBuiltSearch()
  const kind = readyMadeCategories.find((each) => each === query.get(preBuiltQuery.kind))
  const page = useScrollOfEach(kind)
  // Without the one that is shown in full: the list is what people come back to.
  useEffect(() => {
    const query = new URLSearchParams(kind && { [preBuiltQuery.kind]: kind })
    notePlace(emailsPages.preBuilt, query)
  }, [kind])
  const found = cards.filter(
    ({ ready }) => (!kind || ready.category === kind) && fits(ready, search)
  )
  return (
    <div ref={page} className="relative flex min-h-full flex-col gap-6.5 pt-3.5 pb-7.5 pl-1">
      <PageHeading>{copy.title}</PageHeading>
      <p role="status" className="sr-only">
        {search && copy.count(found.length)}
      </p>
      {kind ? (
        <OneKind key={kind} kind={kind} cards={found} />
      ) : (
        readyMadeCategories.map((each) => {
          const own = found.filter(({ ready }) => ready.category === each)
          return own.length > 0 && <Row key={each} kind={each} cards={own} />
        })
      )}
      {!found.length && (
        <div className="m-auto flex flex-col items-center pb-20 text-center">
          <p className="text-[17px]/6 text-ink">{copy.nothing}</p>
          <p className="mt-1">{copy.nothingText}</p>
          <button
            type="button"
            onClick={() => searchPreBuilt("")}
            className={`mt-4 ${dialogButton("strong")}`}
          >
            {copy.clear}
          </button>
        </div>
      )}
      <Preview />
    </div>
  )
}

/**
 * One kind starts at the top, and all kinds are where they were left, also after
 * a visit to the builder. The keyboard goes on from the title.
 */
function useScrollOfEach(kind: ReadyMadeCategory | undefined) {
  const page = useRef<HTMLDivElement>(null)
  const last = useRef({ kind, top: 0, topOfAll: 0 })
  useLayoutEffect(() => {
    const main = page.current?.closest("main")
    if (!main) return
    const now = last.current
    const before = now.kind
    if (before !== kind) {
      now.kind = kind
      now.top = kind ? 0 : now.topOfAll
      if (document.activeElement === document.body) {
        document
          .getElementById(titleOf(kind ?? before))
          ?.focus({ preventScroll: true })
      }
    }
    main.scrollTop = now.top
    const note = () => {
      now.top = main.scrollTop
      if (!kind) now.topOfAll = now.top
    }
    main.addEventListener("scroll", note, { passive: true })
    return () => main.removeEventListener("scroll", note)
  }, [kind])
  return page
}

const titleOf = (kind: ReadyMadeCategory | undefined) => `kind-${kind}`

function Row({ kind, cards }: { kind: ReadyMadeCategory; cards: Card[] }) {
  return (
    <section>
      <div className="mb-3 flex items-center gap-2.5 pr-[calc(var(--edge)+2px)]">
        <Title kind={kind} count={cards.length} />
        <QueryLink
          change={{ [preBuiltQuery.kind]: kind }}
          className="ml-auto rounded-lg text-sm/4.5 text-muted-foreground outline-offset-4 outline-ring hover:text-ink focus-visible:outline-2"
        >
          {copy.seeAll}
          <span className="sr-only">: {emailsCopy.kinds[kind]}</span>
        </QueryLink>
      </div>
      <EmailRow height={heights[kind]} names={titleOf(kind)} count={cards.length}>
        {(tabIndex) =>
          cards.map((card, at) => (
            <ReadyCard key={card.ready.id} {...card} tabIndex={tabIndex(at)} />
          ))
        }
      </EmailRow>
    </section>
  )
}

function OneKind({ kind, cards }: { kind: ReadyMadeCategory; cards: Card[] }) {
  const list = useCardWidth(cards.length > 0)
  return (
    <section className="pr-[calc(var(--edge)-8px)]">
      <div className="mb-3 flex items-center gap-2.5">
        <Hint
          text={copy.allKinds}
          side="bottom"
          aria-label={copy.allKinds}
          render={<QueryLink change={{ [preBuiltQuery.kind]: null }} />}
          className="-my-1 grid size-8 place-items-center rounded-lg text-icon outline-ring hover:bg-hover hover:text-ink focus-visible:outline-2"
        >
          <ArrowLeft2Icon className="size-4.5" />
        </Hint>
        <Title kind={kind} count={cards.length} />
      </div>
      <ul ref={list} className={cardGrid}>
        {cards.map((card) => (
          <ReadyCard key={card.ready.id} {...card} />
        ))}
      </ul>
    </section>
  )
}

function Title({ kind, count }: { kind: ReadyMadeCategory; count: number }) {
  return (
    <>
      <h2
        id={titleOf(kind)}
        tabIndex={-1}
        className="text-[17px]/6 text-ink outline-none"
      >
        {emailsCopy.kinds[kind]}
      </h2>
      <p className="rounded-full bg-hover px-2.5 py-0.5 text-[13px]/5 text-ink">
        <span aria-hidden>{count}</span>
        <span className="sr-only">{copy.count(count)}</span>
      </p>
    </>
  )
}

function ReadyCard({
  ready,
  email,
  tabIndex,
}: Card & { tabIndex?: 0 | -1 }) {
  const { id, name, style, category } = ready
  return (
    <EmailCard
      email={email}
      name={name}
      color={familyColors[style]}
      section={category !== "full"}
      height={heights[category]}
      title={
        <QueryLink
          change={{ [preBuiltQuery.show]: id }}
          tabIndex={tabIndex}
          className={cardLink}
        >
          {name}
        </QueryLink>
      }
      action={
        <Link
          href={newEmail({ module: id })}
          tabIndex={tabIndex}
          prefetch={false}
          className={cn(
            cardButton,
            "px-3 group-hover/card:bg-ink group-hover/card:text-on-ink group-focus-within/card:bg-ink group-focus-within/card:text-on-ink"
          )}
        >
          {copy.use}
          <span className="sr-only">: {name}</span>
        </Link>
      }
    />
  )
}

/** What the address asks for, over the page. "Back" closes it. */
function Preview() {
  const [query, setQuery] = useQuery()
  const here = useIsHere()
  const shown = cards.find(({ ready }) => ready.id === query.get(preBuiltQuery.show))
  /** Opened from this page, so the page is one step back. */
  const opened = useRef(false)
  const before = useRef(shown)
  useEffect(() => {
    if (shown && !before.current) opened.current = true
    if (!shown) opened.current = false
    before.current = shown
  }, [shown])

  if (!shown || !here) return null
  const { id, name, category } = shown.ready
  const show = (id: string | null) => setQuery({ [preBuiltQuery.show]: id }, true)

  function turn(direction: 1 | -1) {
    const same = cards.filter(({ ready }) => ready.category === category)
    const at = same.indexOf(shown!) + direction
    show(same[(at + same.length) % same.length].ready.id)
  }

  function close() {
    if (!opened.current) return show(null)
    opened.current = false
    history.back()
  }

  return (
    <EmailPreview
      id={id}
      name={name}
      kind={emailsCopy.categories[category]}
      email={shown.email}
      isReadyMade
      alone={emailAlone({ module: id })}
      use={{ name: copy.use, href: newEmail({ module: id }) }}
      onTurn={turn}
      onClose={close}
    />
  )
}

/**
 * The page stays in memory after leaving it, and what it shows over the frame
 * would stay on the screen. Effects end when it is left.
 */
function useIsHere() {
  const [here, setHere] = useState(true)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHere(true)
    return () => setHere(false)
  }, [])
  return here
}
