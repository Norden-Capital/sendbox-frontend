/** The page's name for screen readers. Nothing of it can be seen. */
export function PageHeading({ children }: { children: string }) {
  return <h1 className="sr-only">{children}</h1>
}
