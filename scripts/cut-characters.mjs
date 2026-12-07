// Cuts a character sheet (figures on a plain white background, in rows) into one transparent PNG
// per figure. The background is the near-white, low-saturation area connected to the image edge,
// so white clothes inside the figures' outlines stay. Figures are found by empty columns per row.
//
//   node scripts/cut-characters.mjs <sheet.png> <out-dir> <row1-name> <row2-name> ...
//   node scripts/cut-characters.mjs sheet.png public/story/characters faris mahmoud
// writes faris-1.png … faris-5.png, mahmoud-1.png … (left to right).
import { chromium } from 'playwright'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

const [sheet, outDir, ...names] = process.argv.slice(2)
if (!sheet || !outDir || !names.length) {
  console.error('usage: node scripts/cut-characters.mjs <sheet.png> <out-dir> <row names…>')
  process.exit(1)
}
mkdirSync(outDir, { recursive: true })
const dataUrl = `data:image/png;base64,${readFileSync(sheet).toString('base64')}`

const browser = await chromium.launch()
const page = await browser.newPage()
const pieces = await page.evaluate(async ({ dataUrl, rows }) => {
  const img = new Image()
  img.src = dataUrl
  await img.decode()
  const W = img.width, H = img.height
  const c = new OffscreenCanvas(W, H)
  const ctx = c.getContext('2d')
  ctx.drawImage(img, 0, 0)
  const im = ctx.getImageData(0, 0, W, H)
  const d = im.data
  const isBg = (i) => {
    const r = d[i], g = d[i + 1], b = d[i + 2]
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b)
    return mn > 200 && mx - mn < 22
  }
  // Flood fill the background from every edge pixel.
  const bg = new Uint8Array(W * H)
  const stack = []
  for (let x = 0; x < W; x++) stack.push(x, (H - 1) * W + x)
  for (let y = 0; y < H; y++) stack.push(y * W, y * W + W - 1)
  while (stack.length) {
    const p = stack.pop()
    if (bg[p] || !isBg(p * 4)) continue
    bg[p] = 1
    const x = p % W, y = (p / W) | 0
    if (x > 0) stack.push(p - 1)
    if (x < W - 1) stack.push(p + 1)
    if (y > 0) stack.push(p - W)
    if (y < H - 1) stack.push(p + W)
  }
  // Background goes transparent; light pixels touching it fade by how light they are (soft edge).
  for (let p = 0; p < W * H; p++) {
    const i = p * 4
    if (bg[p]) { d[i + 3] = 0; continue }
    const x = p % W, y = (p / W) | 0
    const edge = (x > 0 && bg[p - 1]) || (x < W - 1 && bg[p + 1]) || (y > 0 && bg[p - W]) || (y < H - 1 && bg[p + W])
    if (edge) {
      const lum = (d[i] + d[i + 1] + d[i + 2]) / 3
      d[i + 3] = Math.max(0, Math.min(255, Math.round(((255 - lum) / 90) * 255)))
    }
  }
  ctx.putImageData(im, 0, 0)
  const solid = (x, y) => d[(y * W + x) * 4 + 3] > 40

  // Split into rows by empty horizontal bands, then figures by empty vertical bands.
  const bands = (len, filled, minGap) => {
    const out = []
    let start = -1, gap = 0
    for (let k = 0; k < len; k++) {
      if (filled(k)) { if (start < 0) start = k; gap = 0 } else if (start >= 0 && ++gap >= minGap) { out.push([start, k - gap]); start = -1; gap = 0 }
    }
    if (start >= 0) out.push([start, len - 1 - gap])
    return out.filter(([a, b]) => b - a > 40)
  }
  const rowFilled = (y) => { let n = 0; for (let x = 0; x < W; x++) if (solid(x, y)) n++; return n > 3 }
  const rowBands = bands(H, rowFilled, 6).slice(0, rows)
  const out = []
  rowBands.forEach(([y0, y1], r) => {
    const colFilled = (x) => { let n = 0; for (let y = y0; y <= y1; y++) if (solid(x, y)) n++; return n > 2 }
    bands(W, colFilled, 14).forEach(([x0, x1], k) => {
      const pad = 6
      const sx = Math.max(0, x0 - pad), sy = Math.max(0, y0 - pad)
      const w = Math.min(W, x1 + pad) - sx, h = Math.min(H, y1 + pad) - sy
      const pc = new OffscreenCanvas(w, h)
      pc.getContext('2d').drawImage(c, sx, sy, w, h, 0, 0, w, h)
      out.push({ row: r, index: k + 1, w, h, x: sx, y: sy, pc })
    })
  })
  const res = []
  for (const o of out) {
    const blob = await o.pc.convertToBlob({ type: 'image/png' })
    const buf = new Uint8Array(await blob.arrayBuffer())
    let bin = ''
    for (let k = 0; k < buf.length; k += 0x8000) bin += String.fromCharCode(...buf.subarray(k, k + 0x8000))
    res.push({ row: o.row, index: o.index, w: o.w, h: o.h, x: o.x, y: o.y, b64: btoa(bin) })
  }
  return { W, H, res }
}, { dataUrl, rows: names.length })
await browser.close()

console.log(`sheet ${pieces.W}×${pieces.H}`)
for (const p of pieces.res) {
  const file = join(outDir, `${names[p.row]}-${p.index}.png`)
  writeFileSync(file, Buffer.from(p.b64, 'base64'))
  console.log(`${file}  ${p.w}×${p.h}  at ${p.x},${p.y}`)
}
