import { useLayoutEffect } from "react"

/**
 * Shows the name of an email on the browser's tab. Without one, the name of the page
 * stays. Next.js may write that a moment later than us, so this looks after it.
 */
export function useTabName(name: string | undefined) {
  useLayoutEffect(() => {
    if (!name) return
    const title = `${name} | SENDBOX`
    const write = () => {
      if (document.title !== title) document.title = title
    }
    write()
    const observer = new MutationObserver(write)
    observer.observe(document.head, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [name])
}
