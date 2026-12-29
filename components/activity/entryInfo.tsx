"use client"

import { useDates } from "@/components/app/dates"
import {
  InfoAction,
  InfoActions,
  InfoBody,
  InfoHeading,
  InfoList,
  InfoText,
  Stat,
} from "@/components/app/infoPanel"
import { IpAddress } from "@/components/app/ipAddress"
import { Mark } from "@/components/app/marks"
import { FilterIcon, ProfileCircleIcon } from "@/components/icons/iconsax"
import type { LogLine } from "@/lib/people"

import { activityCopy } from "./activityCopy"
import { entryText } from "./entryText"

const copy = activityCopy.info

/** The info panel while no entry is chosen. */
export function EntriesInfo({ total }: { total: number }) {
  return (
    <InfoBody>
      <Stat label={copy.entries} value={total} />
      {total > 0 && (
        <>
          <InfoHeading>{copy.none}</InfoHeading>
          <InfoText>{copy.noneText}</InfoText>
        </>
      )}
    </InfoBody>
  )
}

export function EntryInfo({
  line,
  onShowAll,
}: {
  line: LogLine
  onShowAll: (id: string) => void
}) {
  const dates = useDates()
  const { icon, text, small } = entryText(line)
  const { action, actorId, actorName, targetId, targetName, ip } = line
  const nobody =
    action === "PASSWORD_RESET_REQUESTED" ? copy.signedOut : copy.system

  // Only who has an account can be looked up.
  const people = new Map<string, string>()
  if (targetId && targetName) people.set(targetId, targetName)
  if (actorId && actorName && !people.has(actorId)) {
    people.set(actorId, actorName)
  }
  const [first] = people

  return (
    <>
      <InfoBody>
        <Mark icon={icon} size="big" amber={action === "EMAIL_FAILED"} />
        <p className="big text-[15px]/5.25">{text}</p>
        {small && <InfoText>{small}</InfoText>}
        <InfoHeading>{copy.details}</InfoHeading>
        <InfoList
          rows={[
            [copy.when, dates.exact(line.createdAt)],
            [copy.by, actorName ?? nobody],
            [copy.about, targetName !== actorName && targetName],
            [copy.ip, ip && <IpAddress>{ip}</IpAddress>],
          ]}
        />
        <InfoText>{copy.names}</InfoText>
      </InfoBody>
      {first && (
        <InfoActions>
          {[...people].map(([id, name]) => (
            <InfoAction key={id} icon={FilterIcon} onClick={() => onShowAll(id)}>
              {copy.all(name)}
            </InfoAction>
          ))}
          <InfoAction icon={ProfileCircleIcon} href={`/users?person=${first[0]}`}>
            {copy.person(first[1])}
          </InfoAction>
        </InfoActions>
      )}
    </>
  )
}
