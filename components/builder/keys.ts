/** Only for what opens in the browser, and so never in the server's HTML */
export const isMac = () => /Mac/.test(navigator.userAgent)

const fields =
  "input, textarea, select, [contenteditable], [role=dialog], [role=alertdialog]"

/** A window lies over the builder, and has all the keys. */
export const isInWindow = ({ target }: Event) =>
  target instanceof Element &&
  !!target.closest("[role=dialog]:not(.flyout), [role=alertdialog]")

/** Whether keys belong to a field or a window, and not to the builder. */
export const isElsewhere = ({ target }: Event) =>
  target instanceof Element && !!target.closest(fields)
