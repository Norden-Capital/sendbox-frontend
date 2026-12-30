/**
 * The one look of every scrollbar: a plain thumb with square corners, nothing
 * around or behind it. The grey is visible on light and on dark. It is text
 * instead of a CSS file, because emails in a preview are pages of their own and
 * need it too.
 *
 * In Chrome and Safari, scrollbar-width and scrollbar-color would switch all of
 * this off again, so only browsers without ::-webkit-scrollbar get them.
 */
export const scrollbarStyles = `
::-webkit-scrollbar { width: 8px; height: 8px; background: transparent; }
::-webkit-scrollbar-button { display: none; width: 0; height: 0; }
::-webkit-scrollbar-track, ::-webkit-scrollbar-corner { background: transparent; border: 0; }
::-webkit-scrollbar-thumb { background: rgb(128 128 128 / 0.7); border: 0; border-radius: 0; }
::-webkit-scrollbar-thumb:hover, ::-webkit-scrollbar-thumb:active { background: rgb(128 128 128); }
@supports not selector(::-webkit-scrollbar) {
  * { scrollbar-width: thin; scrollbar-color: rgb(128 128 128 / 0.8) transparent; }
}
`
