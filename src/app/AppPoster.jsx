import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { AbsoluteFill, cancelRender, continueRender, delayRender, Img, staticFile, useVideoConfig } from 'remotion'
import { Ambient } from '../components/Ambient'
import { font, Fonts, lookOf } from '../theme'
import { BrowserFrame, PhoneFrame } from './frames'
import { DrawnCollage } from '../listing/ListingVideo'
import { drawnPieces, WIDE } from '../../scripts/lib/pieces.mjs'

// A still poster for one standalone app, from the same props as AppAd.
// `poster` 0 is the hero (hook headline + the first feature's drawn cards); 1..n are the
// features. Each shows its drawn `pieces`, or its screenshot when it has none. Renders at 4:5 (feed) and 9:16 (story).
// `look` (a direction's, directions.json) picks the color treatment: brand (green, default), cream or night
// (night also sets the copy to the reading side instead of centered). Those are the only three.

// Each headline line stays on one line: a line wider than `maxWidth` shrinks the whole headline,
// measured once the fonts are in, before the frame is drawn.
const Headline = ({ size, maxWidth, style, ...rest }) => {
  const box = useRef(null)
  const [fit, setFit] = useState(size)
  const [handle] = useState(() => delayRender('fit poster headline'))
  useLayoutEffect(() => {
    document.fonts.ready.then(() => {
      const widest = Math.max(...[...box.current.querySelectorAll('[data-line]')].map((el) => el.getBoundingClientRect().width))
      setFit(widest > maxWidth ? Math.floor((size * maxWidth) / widest) : size)
      continueRender(handle)
    }, cancelRender)
  }, [handle, size, maxWidth])
  return (
    <div ref={box} style={{ ...style, fontSize: fit }}>
      <Lines {...rest} />
    </div>
  )
}

const Lines = ({ lines, accent, accentColor }) =>
  lines.map((line) => (
    <div key={line} data-line style={{ whiteSpace: 'nowrap', width: 'fit-content', marginInline: 'inherit' }}>
      {/* The accent stays where it is in the line (the text around it keeps its order and spaces). */}
      {accent && line.includes(accent) ? (
        <>
          {line.slice(0, line.indexOf(accent))}
          <span style={{ color: accentColor }}>{accent}</span>
          {line.slice(line.indexOf(accent) + accent.length)}
        </>
      ) : (
        line
      )}
    </div>
  ))

// Poster-only tweaks to the drawn cards: a row's sub line keeps its line breaks ("\n" in the file
// starts a new line), grey secondary text is a shade darker and a little larger (read at phone size),
// product pictures are larger, an option card's value sits on its title line, and `.stacked` puts the
// cards in one column at a card's width (`--stack`) instead of two narrow columns.
// A store bar (`.sbar`) gets room above and below its text (Arabic dots reach past the font's tight
// line box) and a light edge with a thin dark outline, so it stands out on a green, cream or night poster.
// The `pz-` rules draw the optional poster-only fields (see `enhancePieces`).
// A lone app-cards panel (`cards`) is 900px wide (or the width the fit picked, --pz-w) from the
// stylesheet itself, so the shared single card's 520px never wins, however the fits run. A box of a
// fitted width never shrinks in DrawnCollage's flex box (wider than the poster at zoom 1, it was squeezed
// while measured, so the cards wrapped into short lines and were zoomed to half the poster's width).
const posterCss = `
.poster-pieces .piece .rt span{white-space:pre-line;color:#4f5d54;font-size:22px}
.poster-pieces .piece .sub{color:#56645b;font-size:22px}
.poster-pieces .piece .row>.thumb:not(.ic){width:76px;height:76px}
.poster-pieces .piece .row.box{align-items:flex-start}
.poster-pieces .grid.stacked{display:flex!important;flex-direction:column;gap:28px;width:var(--stack,600px)!important}
.poster-pieces .grid.stacked>div{margin-bottom:0}
.poster-pieces .grid.pz-balanced{display:grid;grid-template-columns:1fr 1fr;gap:28px}
.poster-pieces .grid.pz-balanced>div{margin:0}
.poster-pieces .pz-stat.pz-tint{background:color-mix(in srgb,var(--tint) 6%,#fff);border-inline-start:7px solid var(--tint)}
.poster-pieces .pz-stat.pz-tint .big{color:var(--tint)}
.poster-pieces .pz-unit{font-size:.42em;font-weight:500;color:#6b7a70;margin-inline-start:.3em}
.poster-pieces .pz-tint .pz-unit{color:var(--tint)}
.poster-pieces .pz-list.pz-tint .tot{background:var(--tint);border-radius:14px;padding:14px 20px;align-items:center;justify-content:space-between}
.poster-pieces .pz-list.pz-tint .tot{flex-wrap:wrap;row-gap:4px}
.poster-pieces .pz-list.pz-tint .tot span{color:#fff;font-size:23px;font-weight:700;white-space:nowrap}
.poster-pieces .pz-list.pz-tint .tot b{color:#fff;font-size:25px;white-space:nowrap}
.poster-pieces .pz-bar{display:flex;gap:3px;height:16px;border-radius:99px;overflow:hidden}
.poster-pieces .pz-bar i{display:block;height:100%}
.poster-pieces .pz-dot{flex:none;width:14px;height:14px;border-radius:50%;background:var(--tint)}
.poster-pieces .pz-table .rows>.row~.row{border-top:1px solid #ece6da;padding-top:14px}
.poster-pieces .pz-table .rows>.pz-bar+.row{border-top:0;padding-top:0}
.poster-pieces .pz-table .val{display:flex;align-items:baseline;gap:16px;font-variant-numeric:tabular-nums}
.poster-pieces .pz-pct{display:inline-block;min-width:3.4em;text-align:end;font-weight:500;color:#56645b}
.poster-pieces .pz-table .rows>.row.sel{border-top:0;padding:13px 14px;margin-inline:-14px;border-radius:12px;background:#f6efe4}
.poster-pieces .row.sel.pz-tinted{background:color-mix(in srgb,var(--tint) 9%,#fff)}
.poster-pieces .pz-table .row.sel.pz-tinted :is(b,.val,.pz-pct){color:var(--tint)}
.poster-pieces .pz-break{margin-top:16px}
.poster-pieces .row.pz-down .val{color:#c0392b}
.poster-pieces .pz-vsub{font-size:21px;font-weight:500;color:#56645b}
.poster-pieces .row .val:has(.pz-vsub){display:flex;flex-direction:column;align-items:flex-end;gap:6px}
.poster-pieces .pz-em{font-weight:700;color:#1f2a24}
.poster-pieces .pz-rbtn{flex:none;padding:6px 16px;font-size:19px;color:#1f2a24;background:#fbf8f2;border:1.5px solid #e7e1d6;border-radius:10px;align-self:center}
.poster-pieces .pz-chev{flex:none;width:11px;height:11px;border-top:2.5px solid #6b7a70;border-right:2.5px solid #6b7a70;transform:rotate(45deg);margin-inline:4px;align-self:center}
.poster-pieces.rtl .pz-chev{transform:rotate(-135deg)}
.poster-pieces .pz-glyph{background:var(--gbg)!important;color:var(--gfg)!important}
.poster-pieces .pz-list .rows>.row.pz-band{background:var(--app);border-top:0;border-radius:12px;padding:13px 16px;margin-inline:-16px}
.poster-pieces .row.pz-band :is(b,.val,.rt span,.pz-pct){color:#fff}
.poster-pieces .pz-list .rows>.row.pz-band+.row{border-top:0}
.poster-pieces .row.box.pz-float{display:block}
.poster-pieces .row.box.pz-float>.val{float:right;margin-inline-start:16px;gap:3px}
.poster-pieces.rtl .row.box.pz-float>.val{float:left}
.poster-pieces .row.box.pz-float>.rt{display:block}
.poster-pieces .row.box.pz-float>.rt>*{display:block}
.poster-pieces .row.box.pz-float>.rt>span{margin-top:3px}
.poster-pieces .piece .row.box:not(.pz-float) .val:has(s):not(:has(.pz-vsub)){flex-direction:row;align-items:baseline;gap:12px}
.poster-pieces .piece .row.box:not(.pz-float):has(.val s) .rt span{white-space:pre}
.poster-pieces .piece .row.box:not(.pz-float) .val:has(s):not(:has(.pz-vsub)){flex-wrap:wrap;justify-content:flex-end;row-gap:2px;flex-shrink:1}
.poster-pieces .piece :is(.val,.tot,.price) s{font-size:21px;color:#56645b;font-weight:500}
.poster-pieces .piece.pad:has(.row.box .val s){padding-inline:18px}
.poster-pieces .piece .row.box:not(.pz-float):has(.val s){padding-inline:12px;gap:8px}
.poster-pieces .piece .row.box.sel:not(.pz-float):has(.val s){padding-inline:10.5px}
.poster-pieces .piece .row.box:not(.pz-float) .val:has(s):not(:has(.pz-vsub)){column-gap:6px}
.poster-pieces .piece .thumb.pz-gpic{width:76px;height:76px;overflow:hidden;background:#f3ecdf}
.poster-pieces .piece .thumb.pz-gpic svg{width:100%;height:100%}
.poster-pieces .piece .thumb.pz-gtile{width:76px;height:76px;border-radius:17px;font-size:38px}
.poster-pieces .piece.prompt .sub{text-wrap:balance}
.poster-pieces .piece .pbox{display:grid;grid-template-columns:1fr auto;align-items:end;align-content:space-between;row-gap:14px;min-height:118px}
.poster-pieces .piece .pbox>span:first-child{grid-column:1/-1;align-self:start}
.poster-pieces .piece .pbox>.send{grid-row:2;grid-column:2}
.poster-pieces .piece .pbox>.pz-hint{grid-row:2;grid-column:1;align-self:center;font-size:17px;color:#9aa59d}
.poster-pieces .piece .pz-ans{background:#fff;border:1.5px solid #e7e1d6;color:#8a968d;min-height:72px;align-items:flex-start}
.poster-pieces .piece .qfoot .qn{order:1;display:inline-flex;align-items:center;gap:8px}
.poster-pieces.rtl .piece .qn svg{transform:scaleX(-1)}
.poster-pieces .piece .qn.pz-off{opacity:.5}
.poster-pieces .piece :is(.bub,.said){text-wrap:pretty}
.poster-pieces .piece .bub{align-self:flex-end}
.poster-pieces .piece .said.pz-warn{color:#c2620f;font-size:21px}
.poster-pieces .piece.chat .qcard .sub,.poster-pieces .piece.chat .qfoot,.poster-pieces .piece.chat .qcard .pill,.poster-pieces .piece.chat .cmeta .meta{font-size:22px}
.poster-pieces .pz-ptint .pill.on{background:color-mix(in srgb,var(--ptint) 16%,#fff);color:var(--ptint)}
.poster-pieces .pz-cards .rows{display:grid;grid-template-columns:1fr 1fr;gap:20px}
.poster-pieces .pz-cards .rows>.row{display:grid;grid-template-columns:auto 1fr;grid-template-rows:auto auto auto 1fr auto;grid-template-areas:"cover cover" "thumb pill" "title title" "desc desc" "btn btn";gap:6px 12px;align-items:start;border:1.5px solid #e7e1d6;border-radius:18px;padding:16px;overflow:hidden}
.poster-pieces .pz-cards .row>.rt{display:contents}
.poster-pieces .pz-cover{grid-area:cover;height:118px;margin:-16px -16px 0;background:#f6efe4;position:relative;overflow:hidden}
.poster-pieces .pz-cover::before,.poster-pieces .pz-cover::after{content:'';position:absolute;background-image:var(--cover)}
.poster-pieces .pz-cover::before{display:none}
.poster-pieces .pz-cover::after{inset:10% 0;background-position:center;background-size:contain;background-repeat:no-repeat}
.poster-pieces .pz-cover.pz-multi{display:flex;justify-content:center;align-items:center;gap:2%}
.poster-pieces .pz-cover.pz-multi::after{display:none}
.poster-pieces .pz-multi>.pz-art{position:relative;z-index:1;width:30%;height:86%;background-position:center;background-size:contain;background-repeat:no-repeat}
.poster-pieces .pz-multi>.pz-art:not(.pz-panel):nth-child(2){height:100%}
.poster-pieces .pz-cover::after,.poster-pieces .pz-multi>.pz-art{-webkit-mask-image:radial-gradient(circle closest-side,#000 70%,transparent 100%);mask-image:radial-gradient(circle closest-side,#000 70%,transparent 100%);mix-blend-mode:multiply}
.poster-pieces .pz-multi>.pz-panel{width:26%;height:70%;display:flex;flex-direction:column;gap:5px;padding:6px;box-sizing:border-box;background:#fff;border-radius:8px;box-shadow:0 2px 7px rgba(31,42,36,.16);-webkit-mask-image:none;mask-image:none;mix-blend-mode:normal}
.poster-pieces .pz-panel>.pz-pimg{flex:1;min-height:0;border-radius:5px;background:#f3ecdf center/contain no-repeat}
.poster-pieces .pz-panel>.pz-pl{height:5px;width:80%;border-radius:3px;background:#e7e1d6}
.poster-pieces .pz-panel>.pz-pl+.pz-pl{width:55%}
.poster-pieces .pz-panel>.pz-pb{height:9px;width:45%;border-radius:4px;background:var(--app)}
.poster-pieces .pz-multi>.pz-art{flex:0 1 auto;min-width:0}
.poster-pieces .pz-multi>.pz-panel{width:36%;height:90%;gap:4px;padding:5px}
.poster-pieces .pz-panel>.pz-pl{height:4px}
.poster-pieces .pz-panel>.pz-pimg{position:relative;overflow:hidden}
.poster-pieces .pz-pimg.pz-pblend{background:radial-gradient(ellipse at 50% 42%,var(--c0),var(--c1))}
.poster-pieces .pz-pimg>.pz-pa{position:absolute;inset:0;background-position:center;background-size:contain;background-repeat:no-repeat;-webkit-mask-image:radial-gradient(circle closest-side,#000 72%,transparent 100%);mask-image:radial-gradient(circle closest-side,#000 72%,transparent 100%)}
.poster-pieces .pz-cards .pz-cover.pz-multi{padding-inline:84px;box-sizing:border-box}
.poster-pieces .pz-cover.pz-blend{background:radial-gradient(circle 88.5px at 50% 42%,var(--c0),var(--c1))}
.poster-pieces .pz-cover.pz-blend::after{inset:0;-webkit-mask-image:radial-gradient(closest-side,#000 90%,transparent 100%);mask-image:radial-gradient(closest-side,#000 90%,transparent 100%);mix-blend-mode:normal}
.poster-pieces .piece.pz-cards .row>.thumb{grid-area:thumb;align-self:center;position:relative;z-index:2;width:60px;height:60px;border-radius:14px;font-size:30px;border:3px solid #fff;margin-top:-26px}
.poster-pieces .pz-cards .row>.pill{grid-area:pill;justify-self:end;align-self:end;font-size:20px;padding:3px 14px}
.poster-pieces .pz-cards .rt>b{grid-area:title}
.poster-pieces .piece.pz-cards .rt>span{grid-area:desc;font-size:25px;line-height:1.6;color:#3f4b44;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;margin-top:4px}
.poster-pieces .piece.sbar{padding:20px 28px;line-height:1.6;border:2.5px solid rgba(255,255,255,.7);box-shadow:0 0 0 1.5px rgba(20,39,28,.18),0 20px 50px rgba(20,39,28,.22)}
.poster-pieces .pz-multi>.pz-art:not(.pz-panel){flex:1 1 0;width:auto;max-width:118px}
.poster-pieces .pz-cards .row>.pz-rbtn{grid-area:btn;justify-self:start;align-self:end;margin-top:8px;background:var(--app);border-color:var(--app);color:#fff}
.poster-pieces .pz-cards .pz-cover.pz-multi{padding-inline:0;gap:14px}
.poster-pieces .pz-cards .pz-multi>.pz-art.pz-art{flex:none;width:min(112px,44%);max-width:none}
.poster-pieces .pz-cards .pz-cover.pz-multi{padding-block:4px 24px}
.poster-pieces .grid[data-pzw]{width:var(--pz-w)!important}
.poster-pieces .grid:has(>:only-child .piece.pz-cards){width:var(--pz-w,900px)!important}
.poster-pieces .grid[data-pzw],.poster-pieces .grid:has(>:only-child .piece.pz-cards){flex:none;min-width:var(--pz-w,900px)!important;max-width:none!important}
`

// Icons only posters draw, each in its own colors (a row's or stat's `glyph`; its `icon` stays the
// fallback for the other renders). Generic marks, never a payment network's or brand's logo.
const glyphStroke = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'
const GLYPHS = {
  hourglass: { bg: '#f3ecdf', fg: '#1f2a24', svg: `<svg viewBox="0 0 24 24" ${glyphStroke}><path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9"/></svg>` },
  card: { bg: '#e9eafb', fg: '#2d3a8c', svg: `<svg viewBox="0 0 24 24" ${glyphStroke}><rect x="2" y="5" width="20" height="14" rx="2.5"/><path d="M2 10h20M6 15h4"/></svg>` },
  'debit-card': { bg: '#e2f3ea', fg: '#17734a', svg: `<svg viewBox="0 0 24 24" ${glyphStroke}><rect x="2" y="5" width="20" height="14" rx="2.5"/><rect x="5.5" y="9" width="5" height="4" rx="1"/><path d="M14 15h4"/></svg>` },
  phone: { bg: '#f1e7fa', fg: '#6a2c9e', svg: `<svg viewBox="0 0 24 24" ${glyphStroke}><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M10 18h4"/></svg>` },
  // No `bg`: only the mark changes, in the card's own colors (a card title's icon).
  grid: { svg: `<svg viewBox="0 0 24 24" ${glyphStroke}><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>` },
  // `tile`: an app's icon tile (dark green, as BannAi's own app logos), as large as a row's picture.
  'tile-gift': { tile: true, bg: 'linear-gradient(135deg,#2a5a3c,#14271c)', fg: '#fff', svg: `<svg viewBox="0 0 24 24" ${glyphStroke}><rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v8h14v-8M12 8v13M12 8S10.5 3 8 4s0 4 4 4zm0 0s1.5-5 4-4 0 4-4 4z"/></svg>` },
  'tile-waw': { tile: true, bg: 'linear-gradient(135deg,#2a5a3c,#14271c)', fg: '#fff', svg: `<svg viewBox="0 0 24 24"><text x="12" y="12" text-anchor="middle" dominant-baseline="central" font-size="15" font-weight="700" fill="currentColor">و</text></svg>` },
  // `pic`: a small drawn product picture in the art files' style (its own background square), as large
  // as a row's art picture, for a product public/art has no file for. A kraft paper gift bag with
  // paper handles and a ribbon tag.
  'paper-bag': {
    pic: true,
    svg: `<svg viewBox="0 0 100 100"><defs><radialGradient id="pz-bag-bg" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#fdf6ea"/><stop offset="1" stop-color="#f0dcbd"/></radialGradient><linearGradient id="pz-bag-f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e2b47c"/><stop offset="1" stop-color="#b9824a"/></linearGradient></defs><rect width="100" height="100" fill="url(#pz-bag-bg)"/><ellipse cx="50" cy="91" rx="28" ry="3.4" fill="#2a1d14" opacity="0.16"/><path d="M38 38c0-14 24-14 24 0" fill="none" stroke="#a06c38" stroke-width="3.2" stroke-linecap="round"/><path d="M27 37h46l3 49H24z" fill="url(#pz-bag-f)"/><path d="M27 37h46l-1 6H28z" fill="#c99358"/><path d="M24 86l3-49 4 49z" fill="#a87440" opacity=".55"/><circle cx="38" cy="45" r="1.8" fill="#7a4f26"/><circle cx="62" cy="45" r="1.8" fill="#7a4f26"/><path d="M61 68l8-2 2 8-8 2z" fill="#fff8ee" stroke="#c8264b" stroke-width="1.2"/><path d="M53 60l9 8" stroke="#c8264b" stroke-width="1"/><path d="M50 37v49" stroke="#c8264b" stroke-width="4"/><path d="M50 58c-6-6-13-4-10 1s8 1 10-1c2 2 7 6 10 1s-4-7-10-1" fill="none" stroke="#c8264b" stroke-width="2.6" stroke-linejoin="round"/><path d="M31 48v32" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".35"/></svg>`,
  },
  'tile-ain': { tile: true, bg: 'linear-gradient(135deg,#2a5a3c,#14271c)', fg: '#fff', svg: `<svg viewBox="0 0 24 24"><text x="12" y="12" text-anchor="middle" dominant-baseline="central" font-size="15" font-weight="700" fill="currentColor">ع</text></svg>` },
}
const ARROW = `<svg viewBox="0 0 24 24" ${glyphStroke}><path d="M5 12h14M13 6l6 6-6 6"/></svg>`

const el = (tag, cls, text) => {
  const node = document.createElement(tag)
  node.className = cls
  if (text != null) node.textContent = text
  return node
}

// Bolds each of `ems` (a string or a list) where it first appears in `node`'s text. Any space matches
// any other (amounts in the files keep "SAR" and the number together with a no-break space).
const bold = (node, ems) => {
  if (!node || !ems) return
  const t = node.textContent
  const plain = (s) => s.replace(/\s/g, ' ')
  const hits = [].concat(ems).map((e) => [plain(t).indexOf(plain(e)), e.length]).filter(([at]) => at >= 0).sort((a, b) => a[0] - b[0])
  if (!hits.length) return
  const parts = []
  let pos = 0
  for (const [at, len] of hits) {
    if (at < pos) continue
    parts.push(t.slice(pos, at), el('b', 'pz-em', t.slice(at, at + len)))
    pos = at + len
  }
  parts.push(t.slice(pos))
  node.replaceChildren(...parts)
}

// Poster-only fields, drawn on top of the shared card HTML (other renders ignore them):
// - piece `tint` (a color): a stat becomes the app's tinted card with an accent edge and a figure in
//   that color; a list's total becomes a band in that color.
// - stat value "<number> <unit>": the unit (up to 4 letters, e.g. SAR) is drawn small after the number.
// - list `sub`: a line under the title. `table: true`: rows divided by lines, a trailing percent in
//   a value gets its own column. `bars` (numbers): a stacked bar under the title, one segment per row
//   with a `tint`, in that row's color.
// - row `tint`: a dot in that color (lists with `bars`); with `selected`, the row is tinted.
//   `selected` in a table: the highlighted row. `down`: a red value. `break`: space before it (a new
//   group). `valueSub`: a second line under the value. `em`: that part of the sub line in bold.
//   `button`: a small button at the row's end. `chevron`: a chevron at the row's end.
//   `band`: the row is a bar filled with the app color, white text (a subtotal such as "Paid by the customer").
// - row or stat `glyph`: one of GLYPHS instead of its icon. Stat `em` (a string or a list): those
//   parts of its note in bold. A list's `glyph`: its title icon.
// - list `cards: true`: rows drawn as app cards two to a row (row `cover`: an art file on top, the
//   icon, `pill`, title, `sub` as the description, `button` at the bottom). `pillTint`: the pills' color.
// - prompt `hint`: the small line beside the send button. Chat `question.answer`: the free-text
//   field under the options; `question.selected` (an option's index) picks one, else none is picked
//   and "next" is dimmed; "next" gets its arrow. A chat message's `warn: true`: the builder's orange
//   notice (checks not all finished).
// - a card's single `cover` picture fills its banner: the banner continues the picture's own
//   background (the art files' "<name>-bg" gradient, read from the file), so no square tile shows.
// Returns the promises of those reads (the frame waits for them).
const enhancePieces = (grid, list) => {
  const tints = []
  if (grid.dataset.pz) return tints
  grid.dataset.pz = '1'
  ;[...grid.children].forEach((cell, i) => {
    const p = list[i]
    const piece = cell.querySelector('.piece')
    if (!p || !piece) return
    piece.classList.add(`pz-${p.type}`)
    if (p.tint) {
      piece.classList.add('pz-tint')
      piece.style.setProperty('--tint', p.tint)
    }
    const glyph = (node, name) => {
      const g = GLYPHS[name]
      if (!node || !g) return
      node.innerHTML = g.svg
      if (g.pic) node.classList.add('pz-gpic')
      if (!g.bg) return
      node.classList.add('pz-glyph')
      if (g.tile) node.classList.add('pz-gtile')
      node.style.setProperty('--gbg', g.bg)
      node.style.setProperty('--gfg', g.fg)
    }
    if (p.type === 'stat') {
      glyph(piece.querySelector('.stat-top .ph-ic'), p.glyph)
      bold(piece.querySelector(':scope > .sub'), p.em)
      const big = piece.querySelector('.big')
      const text = big?.textContent.trim() || ''
      const after = text.match(/^(.*\d\S*)\s+([^\d\s]{1,4})$/u)
      const before = text.match(/^([^\d\s]{1,4})\s+(\S*\d.*)$/u)
      if (after) big.replaceChildren(after[1], el('small', 'pz-unit', after[2]))
      else if (before) big.replaceChildren(el('small', 'pz-unit', before[1]), before[2])
    }
    if (p.type === 'prompt' && p.hint) {
      const send = piece.querySelector('.pbox > .send')
      if (send) send.before(el('span', 'pz-hint', p.hint))
    }
    if (p.type === 'chat') {
      const said = [...piece.querySelectorAll(':scope > .bub, :scope > .said')]
      ;(p.messages || []).forEach((m, k) => m.warn && said[k]?.classList.add('pz-warn'))
    }
    const q = p.type === 'chat' && p.question
    if (q) {
      const card = piece.querySelector('.qcard')
      const opts = card ? [...card.querySelectorAll('.pills > .pill')] : []
      opts.forEach((o, k) => o.classList.toggle('on', k === q.selected))
      if (q.answer && card) card.querySelector('.pills')?.after(el('div', 'inp pz-ans', q.answer))
      const next = card?.querySelector('.qn')
      if (next) {
        next.insertAdjacentHTML('beforeend', ARROW)
        if (q.selected == null) next.classList.add('pz-off')
      }
    }
    if (p.type !== 'list') return
    glyph(piece.querySelector('.ph > .ph-ic'), p.glyph)
    if (p.cards) piece.classList.add('pz-cards')
    if (p.pillTint) {
      piece.classList.add('pz-ptint')
      piece.style.setProperty('--ptint', p.pillTint)
    }
    if (p.table) piece.classList.add('pz-table')
    if (p.sub) {
      const sub = el('div', 'sub pz-lsub', p.sub)
      const headEl = piece.querySelector('.ph')
      if (headEl) headEl.after(sub)
      else piece.prepend(sub)
    }
    const rowsEl = piece.querySelector('.rows')
    const rowEls = rowsEl ? [...rowsEl.children] : []
    const rows = p.rows || []
    if (p.bars?.length && rowsEl) {
      const colors = rows.filter((r) => r.tint).map((r) => r.tint)
      const bar = el('div', 'pz-bar')
      p.bars.forEach((v, k) => {
        const seg = el('i', '')
        seg.style.flex = `${v} 0 0`
        seg.style.background = colors[k] || 'var(--app)'
        bar.append(seg)
      })
      const first = rows.findIndex((r) => r.title)
      rowsEl.insertBefore(bar, rowEls[first] || null)
    }
    rows.forEach((r, k) => {
      const row = rowEls[k]
      if (!row) return
      if (r.tint) {
        row.classList.add('pz-tinted')
        row.style.setProperty('--tint', r.tint)
        if (p.bars?.length) row.prepend(el('i', 'pz-dot'))
      }
      if (r.down) row.classList.add('pz-down')
      if (r.break) row.classList.add('pz-break')
      if (r.band) row.classList.add('pz-band')
      glyph(row.querySelector('.thumb.ic'), r.glyph)
      bold(row.querySelector('.rt span'), r.em)
      let val = row.querySelector('.val')
      if (val && p.table && !val.querySelector('s')) {
        const m = val.textContent.trim().match(/^(.*\S)\s+(⁦?-?[\d.,]+%⁩?)$/u)
        if (m) val.replaceChildren(el('span', '', m[1]), el('span', 'pz-pct', m[2]))
      }
      if (r.valueSub) {
        if (!val) {
          val = el('span', 'val')
          row.append(val)
        }
        val.append(el('span', 'pz-vsub', r.valueSub))
        // An option card's value and its second line float at the end, beside the title and the first
        // sub line, so the sub's later lines run under them at full width (as the app's order rows).
        const rt = row.querySelector('.rt')
        if (p.boxed && rt && !r.button && !r.chevron && !row.querySelector('.thumb, .chk, .pill')) {
          row.insertBefore(val, rt)
          row.classList.add('pz-float')
        }
      }
      if (r.button) row.append(el('span', 'btn ghost pz-rbtn', r.button))
      if (r.chevron) row.append(el('i', 'pz-chev'))
      if (p.cards) {
        const cover = el('span', 'pz-cover')
        // A full-width banner: the picture sits crisp on a plain cream band (no blurred glow).
        // A list of art files draws a small group of pictures (as the app's banners show several objects).
        // The entry "panel" draws a small app screen (picture, two lines, a button) instead of a file.
        const arts = [].concat(r.cover || [])
        // "panel:<art file>" draws that screen with the art file as its picture (a store or offer screen).
        const isPanel = (a) => a === 'panel' || a.startsWith('panel:')
        const multi = arts.length > 1 || arts.some(isPanel)
        if (arts.length && !multi) cover.style.setProperty('--cover', `url('${staticFile(arts[0])}')`)
        if (arts.length === 1 && !multi) tints.push(blendCover(cover, staticFile(arts[0])))
        if (multi) {
          cover.classList.add('pz-multi')
          arts.forEach((a) => {
            if (isPanel(a)) {
              const panel = el('i', 'pz-art pz-panel')
              const pimg = el('span', 'pz-pimg')
              const src = a.slice('panel:'.length)
              // The picture's square fades into its image area, which takes the picture's own
              // background gradient (read from the file), so no narrow tinted tile shows.
              if (a !== 'panel' && src) {
                const pa = el('i', 'pz-pa')
                pa.style.backgroundImage = `url('${staticFile(src)}')`
                pimg.append(pa)
                tints.push(blendCover(pimg, staticFile(src), 'pz-pblend'))
              }
              panel.append(pimg, el('span', 'pz-pl'), el('span', 'pz-pl'), el('span', 'pz-pb'))
              cover.append(panel)
              return
            }
            const art = el('i', 'pz-art')
            art.style.backgroundImage = `url('${staticFile(a)}')`
            cover.append(art)
          })
        }
        row.prepend(cover)
      }
    })
  })
  // The cards' font joins "ر.س" into the riyal sign; the apps write the letters ("ر.س."), so a
  // zero-width non-joiner keeps them apart (after the bolding above, which matches the plain text).
  const walk = document.createTreeWalker(grid, NodeFilter.SHOW_TEXT)
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (n.nodeValue.includes('ر.س')) n.nodeValue = n.nodeValue.replaceAll('ر.س', 'ر‌.س')
  }
  return tints
}

// The art files draw their picture on a square of a radial gradient (center 50% 42%, radius 75% of
// the square). The banner gets that gradient at the picture's size (the banner's height, 118px), so
// the square's edges disappear. An art file without it keeps the plain banner.
const blendCover = (cover, url, cls = 'pz-blend') =>
  fetch(url)
    .then((r) => r.text())
    .then((svg) => {
      const m = svg.match(/-bg"[^>]*>\s*<stop[^>]*stop-color="([^"]+)"[^>]*\/>\s*<stop[^>]*stop-color="([^"]+)"/)
      if (!m) return
      cover.style.setProperty('--c0', m[1])
      cover.style.setProperty('--c1', m[2])
      cover.classList.add(cls)
    })
    .catch(() => {})

// Two columns where one holds a single card: the cards move from the shared flowing columns to a
// two-column grid in the same places, the single card spanning the other column's rows and centered
// beside them (and a taller single card gets the other column centered beside it), so neither column
// leaves an empty block under it. Other arrangements (a wide card, two cards in each column) are kept.
const balanceColumns = (grid) => {
  const cells = [...grid.children]
  if (cells.length < 3 || cells.some((c) => c.querySelector('.piece.wide'))) return
  grid.style.zoom = 1
  const left = (c) => Math.round(c.getBoundingClientRect().left)
  const first = cells.filter((c) => left(c) === left(cells[0]))
  const second = cells.filter((c) => !first.includes(c))
  if (!second.length || new Set(second.map(left)).size !== 1) return
  const [lone, many] = first.length === 1 ? [first, second] : second.length === 1 ? [second, first] : []
  if (!lone) return
  grid.classList.add('pz-balanced')
  const col = (cs) => (cs === first ? 1 : 2)
  many.forEach((c, k) => {
    c.style.gridColumn = col(many)
    c.style.gridRow = k + 1
    c.style.alignSelf = k === 0 ? 'end' : k === many.length - 1 ? 'start' : 'center'
  })
  lone[0].style.gridColumn = col(lone)
  lone[0].style.gridRow = `1 / span ${many.length}`
  lone[0].style.alignSelf = 'center'
  return { lone: lone[0], col: col(lone), other: many[0] }
}

// Balanced columns whose single card is shorter than the other column, on a poster with room to
// the sides (the cards are limited by the height, as at 4:5): the single card is drawn larger, its
// column widened by as much, up to the room left and the other column's height. The other cards keep
// their size (the grid only grows into the free width).
const growLone = (grid, bal, width, area, maxZoom) => {
  const z = fitZoom(grid, width, area, maxZoom)
  const g = grid.getBoundingClientRect()
  const cell = bal.lone.getBoundingClientRect()
  const other = bal.other.getBoundingClientRect()
  const k = Math.min(1 + ((width / z) * 0.98 - g.width) / cell.width, g.height / cell.height, 1.35)
  if (!(k > 1.05)) return
  const cols = [other.width, other.width]
  cols[bal.col - 1] = cell.width * k
  grid.style.gridTemplateColumns = cols.map((c) => `${c}px`).join(' ')
  grid.style.width = `${g.width + cell.width * (k - 1)}px`
  bal.lone.style.width = `${cell.width}px`
  bal.lone.style.zoom = k
}

const fitZoom = (grid, width, height, max) => {
  grid.style.zoom = 1
  const r = grid.getBoundingClientRect()
  return Math.min(width / r.width, height / r.height, max)
}

// The cards get the space left between the copy and the footer, measured once the fonts are in.
// Two or more cards are stacked in one column unless that makes them much smaller than two columns
// (`forceStack`: one card plus a notice always stacks). Then a big card figure that can't break
// (number and currency joined) is zoomed down to fit its card.
const usePosterPieces = ({ drawn, width, maxZoom, forceStack }) => {
  const box = useRef(null)
  const [area, setArea] = useState(null)
  const [handle] = useState(() => delayRender('lay out poster cards'))
  useLayoutEffect(() => {
    document.fonts.ready.then(() => {
      if (drawn) setArea(Math.max(1, box.current.clientHeight * 0.95))
      else continueRender(handle)
    }, cancelRender)
  }, [handle, drawn])
  useLayoutEffect(() => {
    if (area == null) return
    // Registered after DrawnCollage's own fit (a child's effect runs first), so this sees its zoom.
    document.fonts.ready.then(() => {
      const grid = box.current.querySelector('.grid')
      const tints = grid ? enhancePieces(grid, drawn) : []
      if (grid && grid.children.length > 1) {
        grid.classList.add('stacked')
        // A wider column when it keeps the cards about as large (a short, wide space: 4:5),
        // so they fill the poster's width instead of half of it.
        const stackAt = (w) => {
          grid.style.setProperty('--stack', `${w}px`)
          return fitZoom(grid, width, area, maxZoom)
        }
        let stacked = stackAt(600)
        let stackWidth = 600
        for (const w of [720, 840]) {
          const z = stackAt(w)
          if (z >= stacked * 0.97) {
            stackWidth = w
            stacked = Math.max(stacked, z)
          }
        }
        stacked = stackAt(stackWidth)
        if (!forceStack) {
          grid.classList.remove('stacked', 'single')
          grid.style.width = '960px'
          const columns = fitZoom(grid, width, area, maxZoom)
          if (stacked >= columns * 0.85) grid.classList.add('stacked')
          else {
            const bal = balanceColumns(grid)
            if (bal) growLone(grid, bal, width, area, maxZoom)
          }
        }
        grid.style.zoom = fitZoom(grid, width, area, maxZoom)
      } else if (grid) {
        // One card: refit after the poster-only additions changed its size. App cards (`cards`) sit
        // two to a row, so the card gets a wider box than a single card's.
        // A conversation's text reflows: a wider card wraps it onto fewer lines, so it is drawn larger
        // when the space is short and wide. The widest box that keeps it about as large is taken
        // (app cards too: wider cards fill a short, wide poster instead of leaving its sides empty).
        // The box's width is kept in a custom property with an !important rule (posterCss): a re-render
        // of DrawnCollage writes its own inline width (520px for one card) back over a plain style.width,
        // which left the fitted zoom applied to a half-width card.
        // The width is also written inline with !important, so no other width (the shared 520px of a
        // single card, which left a story's app cards at half the poster's width) can win over it.
        const setWidth = (w) => {
          grid.style.setProperty('--pz-w', `${w}px`)
          grid.style.setProperty('width', `${w}px`, 'important')
          grid.dataset.pzw = '1'
        }
        const cards = grid.querySelector('.pz-cards')
        if (cards) setWidth(900)
        // A conversation in a tall, narrow space (9:16) is limited by the width instead: a narrower
        // box wraps it onto more lines, so it is drawn larger and fills more of the height.
        if (cards || grid.querySelector('.piece.chat')) {
          const tries = [[grid.offsetWidth, fitZoom(grid, width, area, maxZoom)]]
          for (const w of cards ? [1000, 1100] : [480, 560, 640, 760]) {
            setWidth(w)
            tries.push([w, fitZoom(grid, width, area, maxZoom)])
          }
          const best = Math.max(...tries.map(([, z]) => z))
          const bestWidth = Math.max(...tries.filter(([, z]) => z >= best * 0.97).map(([w]) => w))
          setWidth(bestWidth)
        }
        grid.style.zoom = fitZoom(grid, width, area, maxZoom)
      }
      for (const el of box.current.querySelectorAll('.piece .big')) {
        if (el.scrollWidth > el.clientWidth + 1) el.style.zoom = el.clientWidth / el.scrollWidth
      }
      return Promise.all(tints).then(() => continueRender(handle))
    }, cancelRender)
  }, [handle, area, width, maxZoom, forceStack, drawn])
  return { box, area }
}

export const AppPoster = (props) => {
  const { width, height } = useVideoConfig()
  // Landscape (16:9, the Salla app page's screenshots): the copy in a column on the reading side, the
  // drawn cards beside it. Sizes follow the height there, so the copy keeps the portrait posters' scale.
  const wide = width / height > 1.4
  const u = wide ? height / 900 : width / 1080
  const tall = height / width > 1.5
  const index = Math.min(props.poster ?? 0, props.features.length)
  const feature = index === 0 ? props.features[0] : props.features[index - 1]
  const headline = index === 0 ? props.hook : feature
  const look = lookOf(props.look, 'brand')
  // A light accent (the app's amber) disappears on cream: the look's copper is used there.
  const accentColor = look.ambient ? props.accentColor || look.accent : look.accent
  const align = look.start ? 'start' : 'center'
  const chips = props.features.map((f) => f.chip).filter(Boolean).slice(0, 3)
  // A row with `poster: false` is left out of the poster's cards (kept in the other renders): room for 4:5.
  const source = drawnPieces(index === 0 && props.hero ? props.hero : feature)
  const drawn = useMemo(
    () => source && source.map((p) => (p.rows ? { ...p, rows: p.rows.filter((r) => r.poster !== false) } : p)),
    [source],
  )
  const stack = drawn && drawn.length > 1 && drawn.filter((p) => !WIDE.includes(p.type)).length === 1
  // Landscape: the room beside the copy column (padding 80u each side, gap 60u, copy 40% of the width).
  const piecesWidth = wide ? width - 220 * u - width * 0.4 : width * 0.86
  const maxZoom = tall ? 1.7 : 1.5
  const { box: figures, area } = usePosterPieces({ drawn, width: piecesWidth, maxZoom, forceStack: !!stack })

  // The app-name pill (logo on its light chip + the app's name) tops every poster of every app.
  const pill = (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 16 * u,
          padding: `${10 * u}px ${24 * u}px ${10 * u}px ${12 * u}px`,
          borderRadius: 999,
          ...look.pill,
          alignSelf: look.start ? 'flex-start' : undefined,
          fontSize: 30 * u,
          fontWeight: 700,
        }}
      >
        {/* The logo sits on its own light chip: dark lettering stays legible on every look's pill. */}
        {props.logo && (
          <Img
            src={staticFile(props.logo)}
            style={{ width: 56 * u, height: 56 * u, padding: 5 * u, boxSizing: 'border-box', objectFit: 'contain', background: '#fff', borderRadius: 14 * u }}
          />
        )}
        {props.appName}
      </div>
  )
  const copyWidth = wide ? width * 0.4 : width - 140 * u
  const copyAlign = wide ? 'start' : align
  const headlineEl = (
      <Headline
        size={(tall ? 92 : 80) * u * (look.start || wide ? 1.08 : 1)}
        maxWidth={copyWidth}
        style={{ fontWeight: 900, lineHeight: props.lang === 'ar' ? 1.4 : 1.2, textAlign: copyAlign, color: look.title, marginInline: look.start || wide ? 0 : 'auto' }}
        lines={headline.headline}
        accent={headline.accent}
        accentColor={accentColor}
      />
  )
  const caption = (index === 0 ? props.tagline : feature.caption) && (
        // Balanced lines: no word left alone on the second line.
        <div style={{ fontSize: 34 * u, color: look.muted, textAlign: copyAlign, maxWidth: wide ? copyWidth : 880 * u, textWrap: 'balance' }}>
          {index === 0 ? props.tagline : feature.caption}
        </div>
  )
  const cards = (
      /* Positioned above the ambient layer so its sparkles never land on a card. */
      <div
        ref={figures}
        className={`poster-pieces${props.lang === 'ar' ? ' rtl' : ''}`}
        style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 0, position: 'relative', zIndex: 1 }}
      >
        <style>{posterCss}</style>
        {drawn ? (
          // The hero poster shows `hero.pieces` when given, else the first feature's.
          area != null && <DrawnCollage list={drawn} appColor={props.appColor} width={piecesWidth} height={area} maxZoom={maxZoom} still />
        ) : tall && feature.mobileScreenshot ? (
          <PhoneFrame src={feature.mobileScreenshot} height={height * 0.46} />
        ) : (
          // 4:5 has room for a ~0.66-wide window under the copy; story fits wider.
          <BrowserFrame src={feature.screenshot} width={width * (tall ? 0.86 : index === 0 && chips.length ? 0.62 : 0.68)} url={props.domain} />
        )}
      </div>
  )
  // Always at the bottom of every poster, like the app-name pill at the top.
  const domain = (
    <div style={{ fontSize: 30 * u, color: look.muted, direction: 'ltr', alignSelf: look.start || wide ? 'flex-start' : undefined }}>{props.domain || 'bannai.tech'}</div>
  )

  if (wide) {
    return (
      <AbsoluteFill
        style={{
          ...font,
          background: look.background,
          direction: props.lang === 'ar' ? 'rtl' : 'ltr',
          flexDirection: 'row',
          alignItems: 'stretch',
          padding: `${70 * u}px ${80 * u}px`,
          gap: 60 * u,
          color: look.text,
        }}
      >
        <Fonts />
        {look.ambient && <Ambient sparkles={false} />}
        <div style={{ flex: `0 0 ${copyWidth}px`, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', gap: 36 * u, position: 'relative', zIndex: 1 }}>
          {pill}
          {headlineEl}
          {caption}
          {domain}
        </div>
        {cards}
      </AbsoluteFill>
    )
  }

  return (
    <AbsoluteFill
      style={{
        ...font,
        background: look.background,
        direction: props.lang === 'ar' ? 'rtl' : 'ltr',
        alignItems: look.start ? 'stretch' : 'center',
        padding: `${(tall ? 120 : 70) * u}px ${70 * u}px`,
        gap: 36 * u,
        color: look.text,
      }}
    >
      <Fonts />
      {/* No sparkles: at fixed spots they land on the headline, which moves with the copy's length. */}
      {look.ambient && <Ambient sparkles={false} />}
      {pill}
      {headlineEl}
      {caption}
      {cards}
      {/* 4:5 gives the chip row's height to the drawn cards (they name the same features). */}
      {index === 0 && chips.length > 0 && (tall || !drawn) && (
        // Plain text, not pills: pills read as buttons. Space below keeps it clear of the domain.
        <div style={{ fontSize: 28 * u, color: look.muted, textAlign: align, marginBottom: 20 * u }}>{chips.join('  ·  ')}</div>
      )}
      {/* No call-to-action button on posters: only the domain closes the poster. */}
      {domain}
    </AbsoluteFill>
  )
}
