// HTML for an app's marketplace card cover: the app's own UI pieces fanned on
// the brand background, with no added text. The card is wide and short and crops
// to its centre (between about 2.4:1 and 4.2:1), so the pieces stay inside the
// middle of the frame, and the bottom corners are left to the app's logo.
import { pathToFileURL } from 'node:url'
import { join } from 'node:path'
import { imageSize } from './image-size.mjs'
import { drawnPieces, pieces, piecesCss } from './pieces.mjs'

export const COVER = { width: 1600, height: 520 }

const BG = 'radial-gradient(700px 500px at 15% 0%,#f4e4d1 0%,transparent 70%),radial-gradient(700px 500px at 90% 100%,#f3b55f66 0%,transparent 70%),linear-gradient(135deg,#fbf7f0,#f3ecdf)'
const fontFaces = (root) =>
  Object.entries({ Regular: 400, Medium: 500, Bold: 700, Black: 900 })
    .map(([name, weight]) => `@font-face{font-family:'Thmanyah Sans';src:url('${pathToFileURL(join(root, 'public/fonts', `thmanyahsans-${name}.woff2`)).href}') format('woff2');font-weight:${weight}}`)
    .join('')

// Where the middle, side and side pieces sit: centre x, top, width, tilt; cy is the vertical
// centre a drawn piece is placed on, so short and tall cards both sit in the middle band that
// survives the crop (at 4.2:1 only about y 70-450 shows).
const SPOTS = [
  { x: 800, top: 46, cy: 260, width: 400, tilt: 0, z: 3 },
  { x: 1180, top: 96, cy: 290, width: 340, tilt: 5, z: 2 },
  { x: 420, top: 96, cy: 290, width: 340, tilt: -5, z: 1 },
]

function piece(root, crop, spot) {
  const file = join(root, 'public', crop.src)
  const size = imageSize(file)
  const box = { x: 0, y: 0, w: size.width, h: size.height, ...crop }
  const scale = spot.width / box.w
  return `<figure style="left:${spot.x - spot.width / 2}px;top:${spot.top}px;width:${spot.width}px;height:${box.h * scale}px;transform:rotate(${spot.tilt}deg);z-index:${spot.z}">
    <img src="${pathToFileURL(file).href}" style="width:${size.width * scale}px;left:${-box.x * scale}px;top:${-box.y * scale}px">
  </figure>`
}

// A drawn piece, laid out 460px wide and zoomed to the spot's width.
function drawn(root, piece, spot, appColor) {
  // zoom scales left/top too, so divide them; translateY(-50%) centres the card on cy.
  const z = spot.width / 460
  return `<div class="drawn" data-x="${spot.x}" data-cy="${spot.cy}" data-w="${spot.width}" style="left:${(spot.x - spot.width / 2) / z}px;top:${spot.cy / z}px;width:460px;zoom:${z};transform:translateY(-50%) rotate(${spot.tilt}deg);z-index:${spot.z}">${pieces([piece], { single: true, appColor, imageUrl: (image) => pathToFileURL(join(root, 'public', image)).href })}</div>`
}

/**
 * The pieces, middle first: `listing.cover.pieces` (drawn) or `listing.cover.crops` (screenshots)
 * if given; else the first slide's drawn pieces (not hint lines); else its crops.
 */
export function coverImage(root, listing) {
  const first = { ...listing, ...(listing.slides?.[0] || {}) }
  const list = listing.cover?.pieces || (!listing.cover?.crops && drawnPieces(first)?.filter((p) => p.type !== 'hint'))
  if (list?.length) {
    // The biggest card in the middle: the order given, with the first one centred.
    return `<!doctype html><html><head><meta charset="utf-8"><style>
${fontFaces(root)}
*{box-sizing:border-box;margin:0}
html,body{width:${COVER.width}px;height:${COVER.height}px;overflow:hidden}
body{position:relative;font-family:'Thmanyah Sans',sans-serif;background:${BG}}
.drawn{position:absolute}
${piecesCss}
.piece{box-shadow:0 22px 60px rgba(20,39,28,.22),0 2px 8px rgba(20,39,28,.08)}
</style></head><body dir="${listing.lang === 'ar' ? 'rtl' : 'ltr'}">${list.slice(0, SPOTS.length).map((p, i) => drawn(root, p, SPOTS[i], listing.appColor)).join('')}
<script>
// A card taller than the band that survives the crop is zoomed down until it fits (kept centred).
for (const d of document.querySelectorAll('.drawn')) {
  const max = 360, h = d.getBoundingClientRect().height
  if (h <= max) continue
  const z = parseFloat(d.style.zoom) * max / h, w = d.dataset.w * max / h
  d.style.zoom = z; d.style.left = (d.dataset.x - w / 2) / z + 'px'; d.style.top = d.dataset.cy / z + 'px'
}
</script></body></html>`
  }
  const crops = listing.cover?.crops || first.crops
  return `<!doctype html><html><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0}
html,body{width:${COVER.width}px;height:${COVER.height}px;overflow:hidden}
body{position:relative;background:${BG}}
figure{position:absolute;overflow:hidden;border-radius:24px;background:#fff;box-shadow:0 22px 60px rgba(20,39,28,.22),0 2px 8px rgba(20,39,28,.08)}
img{position:absolute;max-width:none}
</style></head><body>${crops.slice(0, SPOTS.length).map((crop, i) => piece(root, crop, SPOTS[i])).join('')}</body></html>`
}
