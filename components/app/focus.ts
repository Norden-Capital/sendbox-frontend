/**
 * Where the keyboard goes on: at the element that was used last, or at the menu
 * of its list row when that element is gone, or at the page when the row is
 * gone too.
 */
export function whereToGoOn(last: Element | null, row?: string) {
  if (
    last instanceof HTMLElement &&
    last !== document.body &&
    last.checkVisibility()
  ) {
    return last
  }
  const menus = document.querySelectorAll<HTMLElement>(
    `[data-row="${row}"] [aria-haspopup="menu"]`
  )
  return (
    [...menus].find((menu) => menu.checkVisibility()) ??
    document.getElementById("page")
  )
}

/** After a change that took away the button that was just used. */
export function keepFocus(row?: string) {
  setTimeout(() => {
    if (document.activeElement === document.body) whereToGoOn(null, row)?.focus()
  })
}
