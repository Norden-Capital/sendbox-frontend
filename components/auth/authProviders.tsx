import { CarryOverProvider } from "./carryOver"
import { ScreenHeadingProvider } from "./screenHeading"

/** What the screens share while the visitor goes from one to another. */
export function AuthProviders({ children }: { children: React.ReactNode }) {
  return (
    <CarryOverProvider>
      <ScreenHeadingProvider>{children}</ScreenHeadingProvider>
    </CarryOverProvider>
  )
}
