// HTML for one marketplace listing slide: a collage of real UI crops on one
// side, the app's pitch on the other. Pure string in, string out; render.mjs
// screenshots it. Crops are pixel boxes into the app's own screenshots.
import { pathToFileURL } from 'node:url'
import { join } from 'node:path'
import { imageSize } from './image-size.mjs'

export const SLIDE = { width: 1600, height: 900 }

const COLLAGE = { width: 920, gap: 24, pad: 40 }
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
const fileUrl = (...parts) => pathToFileURL(join(...parts)).href

const fonts = (root) =>
  Object.entries({ Regular: 400, Medium: 500, Bold: 700, Black: 900 })
    .map(
      ([name, weight]) =>
        `@font-face{font-family:'Thmanyah Sans';src:url('${fileUrl(root, 'public/fonts', `thmanyahsans-${name}.woff2`)}') format('woff2');font-weight:${weight}}`,
    )
    .join('')

// Two columns of cards; each card's height follows its crop's aspect ratio,
// and a column that would overflow the slide shrinks to fit.
function layout(crops) {
  const cols = [[], []]
  const heights = [0, 0]
  const colWidth = (COLLAGE.width - COLLAGE.pad * 2 - COLLAGE.gap) / 2
  for (const crop of crops) {
    const i = heights[0] <= heights[1] ? 0 : 1
    const h = (colWidth * crop.h) / crop.w
    cols[i].push({ ...crop, cardHeight: h })
    heights[i] += h + COLLAGE.gap
  }
  const room = SLIDE.height - COLLAGE.pad * 2
  return cols.map((col, i) => {
    const total = heights[i] - COLLAGE.gap
    const fit = total > room ? room / total : 1
    return col.map((card) => ({ ...card, cardWidth: colWidth * fit, cardHeight: card.cardHeight * fit }))
  })
}

function card(root, crop) {
  const file = join(root, 'public', crop.src)
  const { width: imgW } = imageSize(file)
  const scale = crop.cardWidth / crop.w
  return `<figure class="card" style="width:${crop.cardWidth}px;height:${crop.cardHeight}px">
    <img src="${fileUrl(file)}" style="width:${imgW * scale}px;left:${-crop.x * scale}px;top:${-crop.y * scale}px">
    ${crop.label ? `<figcaption class="tag">${esc(crop.label)}</figcaption>` : ''}
  </figure>`
}

const mark = (line, accent) => {
  if (!accent || !line.includes(accent)) return esc(line)
  const [before, ...after] = line.split(accent)
  return `${esc(before)}<span class="mark">${esc(accent)}</span>${esc(after.join(accent))}`
}

export function listingSlide(root, listing) {
  const rtl = listing.lang === 'ar'
  const accent = listing.accentColor || '#f3b55f'
  const columns = layout(listing.crops)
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
h1{font-size:56px;line-height:1.3;font-weight:900;color:#14271c}
.mark{background:linear-gradient(transparent 56%,${accent}aa 56%,${accent}aa 94%,transparent 94%);padding:0 10px;border-radius:6px;box-decoration-break:clone}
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
.tag{position:absolute;top:0;inset-inline-end:0;background:#14271c;color:#fbf7f0;font-size:20px;font-weight:700;padding:7px 18px;border-end-start-radius:16px}
</style></head><body>
<section class="copy">
  <div class="brand"><img src="${fileUrl(root, 'public', listing.logo)}"><span>${esc(listing.appName)}</span></div>
  <h1>${headline}</h1>
  ${listing.subhead ? `<p class="sub">${esc(listing.subhead)}</p>` : ''}
  <ul>${benefits}</ul>
  ${chips ? `<div class="chips">${chips}</div>` : ''}
</section>
<section class="collage">${columns}</section>
</body></html>`
}
