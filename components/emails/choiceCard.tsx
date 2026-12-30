/** The card around a drawing, a name and a line of text. For a link or a button. */
export const choiceCard =
  "flex min-h-0 min-w-0 cursor-pointer flex-col items-center rounded-2xl border border-line px-4 pb-6 text-center outline-offset-2 outline-ring transition-colors duration-150 hover:border-aim focus-visible:outline-2 motion-reduce:transition-none"

/** For a drawing that gets smaller when the card is lower than usual. */
export const scaledDrawing = "h-full max-h-[237px] w-auto"

export function ChoiceContent({
  drawing,
  name,
  text,
}: {
  drawing: React.ReactNode
  name: string
  text: string
}) {
  return (
    <>
      <span className="flex min-h-0 w-full flex-1 items-center justify-center">
        {drawing}
      </span>
      <span className="text-[15px]/5 text-ink">{name}</span>{" "}
      <span className="mt-2 max-w-50 text-[13px]/4.25 text-pretty">{text}</span>
    </>
  )
}
