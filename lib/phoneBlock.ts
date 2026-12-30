/*
 * SENDBOX is not meant for phones. A phone gets the page below instead of any
 * page it asks for, and the page does not say why: the owner wants it that way.
 * So keep phones, screens and devices out of its words, markup and headers.
 *
 * proxy.ts turns away every phone that says it is one. PhoneCheck finds the ones
 * that ask for the desktop site. Tablets and small windows are let in.
 */

/** Set by PhoneCheck just before it loads the page again. */
export const BLOCK_COOKIE = { name: "ctx", value: "0417" }

// Old iPads and Android tablets say "Mobile" or "Android", but never both.
const PHONE =
  /iPhone|iPod|Android.+Mobile|Mobile;.+KAIOS|Windows Phone|IEMobile|BlackBerry|BB10|Opera M(?:in|ob)i/i

export function saysItIsAPhone(headers: Headers) {
  return (
    headers.get("Sec-CH-UA-Mobile") === "?1" ||
    PHONE.test(headers.get("User-Agent") ?? "")
  )
}

/** Never kept anywhere, so that no computer can be given a copy, or the other way round. */
export function blockedAnswer() {
  return new Response(PAGE, {
    status: 403,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "private, no-store",
      Vary: "*",
      "X-Robots-Tag": "noindex",
    },
  })
}

/*
 * Looks like components/errors/errorPage.tsx, with the values of app/entry.css.
 * It stands on its own because a page made by Next.js would also carry the
 * scripts and the name of the page. The icon is Iconsax "danger", Bulk.
 */
const PAGE = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="initial-scale=1">
<meta name="robots" content="noindex">
<title>Request could not be processed. | SENDBOX</title>
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<style>
*{box-sizing:border-box;margin:0}
html{background:oklch(0.145 0 0);color-scheme:dark;-webkit-text-size-adjust:100%;text-size-adjust:100%}
body{position:relative;display:grid;place-items:center;min-height:100vh;min-height:100svh;padding:72px 20px;overflow-x:clip;color:#fff;font:15px/23px ui-sans-serif,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.behind{position:absolute;top:50%;left:50%;width:calc(min(74px + 29.5vw,440px)*1.64);max-width:none;transform:translate(-50%,-50%);overflow:visible;pointer-events:none;user-select:none;-webkit-user-select:none}
.behind text{fill:oklch(0.158 0 0);stroke:oklch(0.255 0 0);stroke-width:1.25px;vector-effect:non-scaling-stroke;paint-order:stroke;font-size:1000px;font-weight:600;letter-spacing:-30px}
main{position:relative;max-width:720px;text-align:center}
main svg{display:block;width:50px;height:50px;margin:0 auto 22px}
h1{font-size:clamp(31px,19px + 2.6vw,54px);line-height:1.1;font-weight:600;letter-spacing:-0.04em;text-wrap:balance}
p{margin-top:14px;color:oklch(0.7 0 0)}
</style>
</head>
<body>
<svg class="behind" viewBox="31 -738 1928 758" aria-hidden="true"><text textLength="1950" lengthAdjust="spacingAndGlyphs">0417</text></svg>
<main>
<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path opacity="0.4" d="M21.76 15.92L15.36 4.4C14.5 2.85 13.31 2 12 2C10.69 2 9.49 2.85 8.63 4.4L2.23 15.92C1.42 17.39 1.33 18.8 1.98 19.91C2.63 21.02 3.91 21.63 5.59 21.63H18.4C20.08 21.63 21.36 21.02 22.01 19.91C22.66 18.8 22.57 17.38 21.76 15.92Z"/><path d="M12 14.75C11.59 14.75 11.25 14.41 11.25 14V9C11.25 8.59 11.59 8.25 12 8.25C12.41 8.25 12.75 8.59 12.75 9V14C12.75 14.41 12.41 14.75 12 14.75Z"/><circle cx="12" cy="17" r="1"/></svg>
<h1>Request could not be processed.</h1>
<p>ERR_CTX_0417</p>
</main>
</body>
</html>
`
