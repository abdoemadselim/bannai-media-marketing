// HTML for an app's marketplace card cover: the app's own UI pieces fanned on
// the brand background, with no added text. The card is wide and short and crops
// to its centre (between about 2.4:1 and 4.2:1), so the pieces stay inside the
// middle of the frame, and the bottom corners are left to the app's logo.
import { pathToFileURL } from 'node:url'
import { join } from 'node:path'
import { imageSize } from './image-size.mjs'

export const COVER = { width: 1600, height: 520 }

// Where the middle, side and side pieces sit: centre x, top, width, tilt.
const SPOTS = [
  { x: 800, top: 46, width: 400, tilt: 0, z: 3 },
  { x: 1150, top: 96, width: 340, tilt: 5, z: 2 },
  { x: 450, top: 96, width: 340, tilt: -5, z: 1 },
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

/** `listing.cover.crops` picks the pieces (middle first); without it, the first slide's. */
export function coverImage(root, listing) {
  const crops = listing.cover?.crops || (listing.slides?.[0] || listing).crops
  return `<!doctype html><html><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0}
html,body{width:${COVER.width}px;height:${COVER.height}px;overflow:hidden}
body{position:relative;background:radial-gradient(700px 500px at 15% 0%,#f4e4d1 0%,transparent 70%),radial-gradient(700px 500px at 90% 100%,#f3b55f66 0%,transparent 70%),linear-gradient(135deg,#fbf7f0,#f3ecdf)}
figure{position:absolute;overflow:hidden;border-radius:24px;background:#fff;box-shadow:0 22px 60px rgba(20,39,28,.22),0 2px 8px rgba(20,39,28,.08)}
img{position:absolute;max-width:none}
</style></head><body>${crops.slice(0, SPOTS.length).map((crop, i) => piece(root, crop, SPOTS[i])).join('')}</body></html>`
}
