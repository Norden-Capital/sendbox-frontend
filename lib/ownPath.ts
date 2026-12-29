/** Only its origin is compared, so any address that isn't ours will do. */
const BASE = "http://own.invalid"

/**
 * The address to open after signing in, if it is a page of this site, and "/"
 * otherwise. Without this check, a link to our sign-in page could send people on
 * to somebody else's site: browsers read "//host" and "/\host" as another site.
 */
export function ownPath(value: unknown) {
  if (typeof value !== "string" || !URL.canParse(value, BASE)) return "/"
  // Browsers drop line breaks and tabs, and take a backslash for a slash.
  if (!/^\/(?!\/)[^\\\p{Cc}]*$/u.test(value)) return "/"

  const url = new URL(value, BASE)
  const path = url.pathname + url.search + url.hash
  // Again after tidying up: "/.//host" becomes "//host".
  if (url.origin !== BASE || path.startsWith("//")) return "/"
  // Not a page, or straight back to where they came from.
  if (/^\/(api|login)(\/|$)/i.test(url.pathname)) return "/"
  return path
}
