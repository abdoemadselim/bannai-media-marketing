// HTML for one marketplace listing slide: the app's illustrative cards (`pieces`,
// drawn in pieces.mjs) on one side, the app's pitch on the other. Pure string in,
// string out; render-listing.mjs screenshots it. A slide with `useScreenshots` (or
// no pieces) shows crops instead: pixel boxes into the app's own captures.
import { pathToFileURL } from 'node:url'
import { join } from 'node:path'
import { imageSize } from './image-size.mjs'
import { drawnPieces, pieces, piecesCss } from './pieces.mjs'

export const SLIDE = { width: 1600, height: 900 }

const COLLAGE = { width: 920, gap: 44, pad: 40 }
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
const fileUrl = (...parts) => pathToFileURL(join(...parts)).href

const fonts = (root) =>
  Object.entries({ Regular: 400, Medium: 500, Bold: 700, Black: 900 })
    .map(
      ([name, weight]) =>
        `@font-face{font-family:'Thmanyah Sans';src:url('${fileUrl(root, 'public/fonts', `thmanyahsans-${name}.woff2`)}') format('woff2');font-weight:${weight}}`,
    )
    .join('')

// Cards go into one or two columns (`columns`, default 2). A card's height
// follows its crop; a column that would overflow shrinks to fit, and a crop is
// never blown up past MAX_UPSCALE (it would blur).
const MAX_UPSCALE = 0.75 // CSS px per image px; the slide renders at 2x
function layout(crops, columns) {
  const count = Math.min(columns, crops.length)
  const cols = Array.from({ length: count }, () => [])
  const heights = Array(count).fill(0)
  const colWidth = (COLLAGE.width - COLLAGE.pad * 2 - COLLAGE.gap * (count - 1)) / count
  for (const crop of crops) {
    const i = heights.indexOf(Math.min(...heights))
    const width = Math.min(colWidth, crop.w * MAX_UPSCALE)
    const height = (width * crop.h) / crop.w
    cols[i].push({ ...crop, cardWidth: width, cardHeight: height })
    heights[i] += height + COLLAGE.gap
  }
  return cols.map((col, i) => {
    const gaps = COLLAGE.gap * (col.length - 1)
    const fit = Math.min(1, (SLIDE.height - COLLAGE.pad * 2 - gaps) / (heights[i] - COLLAGE.gap - gaps))
    return col.map((card) => ({ ...card, cardWidth: card.cardWidth * fit, cardHeight: card.cardHeight * fit }))
  })
}

// A crop without a box is the whole image.
const boxed = (root, crop) => {
  const { width, height } = imageSize(join(root, 'public', crop.src))
  return { x: 0, y: 0, w: width, h: height, ...crop, imageWidth: width }
}

function card(root, crop) {
  const scale = crop.cardWidth / crop.w
  return `<div class="slot">
    <figure class="card" style="width:${crop.cardWidth}px;height:${crop.cardHeight}px">
      <img src="${fileUrl(root, 'public', crop.src)}" style="width:${crop.imageWidth * scale}px;left:${-crop.x * scale}px;top:${-crop.y * scale}px">
    </figure>
    ${crop.label ? `<span class="tag">${esc(crop.label)}</span>` : ''}
  </div>`
}

const mark = (line, accent) => {
  if (!accent || !line.includes(accent)) return esc(line)
  const [before, ...after] = line.split(accent)
  return `${esc(before)}<span class="mark">${esc(accent)}</span>${esc(after.join(accent))}`
}

// The pieces grow or shrink (as type size, so they reflow) until they fill `room`; any text that
// runs past its card's edge is reported in window.__clipped and fails the render.
export const FIT_SCRIPT = (room, roomWidth) => `<script>
document.fonts.ready.then(() => {
  const grid = document.querySelector('.grid')
  for (let z = 1.3; z >= 0.45; z -= 0.02) {
    grid.style.zoom = z
    const r = grid.getBoundingClientRect()
    if (r.height <= ${room} && ${roomWidth ? `r.width <= ${roomWidth}` : 'true'}) break
  }
  window.__clipped = [...grid.querySelectorAll('.piece *')].flatMap((el) => {
    const card = el.closest('.piece').getBoundingClientRect()
    const r = el.getBoundingClientRect()
    return r.width && (r.right > card.right + 1 || r.left < card.left - 1) ? [el.textContent.trim().slice(0, 40)] : []
  })
  window.__fitted = true
})
</script>`

export function listingSlide(root, listing) {
  const rtl = listing.lang === 'ar'
  const accent = listing.accentColor || '#f3b55f'
  const drawn = drawnPieces(listing)
  const columns = drawn
    ? pieces(drawn, { single: listing.columns === 1 || drawn.length === 1, appColor: listing.appColor, imageUrl: (image) => fileUrl(root, 'public', image) })
    : layout(listing.crops.map((c) => boxed(root, c)), listing.columns || 2)
        .map((col) => `<div class="col">${col.map((c) => card(root, c)).join('')}</div>`)
        .join('')
  const benefits = listing.benefits.map((b) => `<li><i>✓</i>${esc(b)}</li>`).join('')
  const chips = (listing.chips || []).map((c) => `<span class="chip">${esc(c)}</span>`).join('')
  const headline = listing.headline.map((line) => `<div>${mark(line, listing.accent)}</div>`).join('')

  return `<!doctype html><html lang="${listing.lang}" dir="${rtl ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><style>
${fonts(root)}
*{box-sizing:border-box;margin:0}
html,body{width:${SLIDE.width}px;height:${SLIDE.height}px;overflow:hidden}
body{font-family:'Thmanyah Sans',sans-serif;color:#223229;display:flex;align-items:center;
  background:radial-gradient(900px 600px at 20% 10%,#f3ecdf 0%,transparent 70%),radial-gradient(800px 600px at 90% 100%,#f4e4d1 0%,transparent 70%),#fbf7f0}
.copy{flex:1;padding:0 56px;display:flex;flex-direction:column;gap:22px}
.brand{display:flex;align-items:center;gap:16px;font-size:28px;font-weight:700}
.brand img{width:48px;height:48px;border-radius:12px}
h1{font-size:56px;line-height:1.3;font-weight:700;color:#14271c}
.mark{color:#d98b3f}
.sub{font-size:24px;line-height:1.6;color:#5b6b5e;font-weight:500}
ul{list-style:none;padding:0;display:flex;flex-direction:column;gap:12px}
li{display:flex;align-items:center;gap:14px;font-size:24px;font-weight:700}
li i{flex:none;width:30px;height:30px;border-radius:50%;background:${accent};color:#14271c;font-style:normal;font-size:18px;display:grid;place-items:center}
.chips{display:flex;flex-wrap:wrap;gap:12px}
.chip{padding:8px 18px;border-radius:999px;border:2px solid #e3d9c6;background:#fff;font-size:20px;font-weight:700}
.collage{width:${COLLAGE.width}px;padding:${COLLAGE.pad}px;display:flex;gap:${COLLAGE.gap}px;align-items:center;justify-content:center;flex:none}
.col{display:flex;flex-direction:column;gap:${COLLAGE.gap}px;align-items:center}
.card{position:relative;overflow:hidden;border-radius:22px;background:#fff;box-shadow:0 18px 50px rgba(20,39,28,.16),0 2px 6px rgba(20,39,28,.06)}
.card img{position:absolute;max-width:none}
.slot{position:relative}
${piecesCss}
.collage .grid{column-gap:28px}
.tag{position:absolute;top:-28px;inset-inline-start:22px;white-space:nowrap;background:#14271c;color:#fbf7f0;font-size:19px;font-weight:700;padding:5px 16px;border-radius:10px;box-shadow:0 6px 16px rgba(20,39,28,.22)}
</style></head><body>
<section class="copy">
  <div class="brand"><img src="${fileUrl(root, 'public', listing.logo)}"><span>${esc(listing.appName)}</span></div>
  <h1>${headline}</h1>
  ${listing.subhead ? `<p class="sub">${esc(listing.subhead)}</p>` : ''}
  <ul>${benefits}</ul>
  ${chips ? `<div class="chips">${chips}</div>` : ''}
</section>
<section class="collage">${columns}</section>
${drawn ? FIT_SCRIPT(SLIDE.height - COLLAGE.pad * 2) : ''}</body></html>`
}
