// Pastes illustrations over photos in an app's captures, so listing images show
// no real people. Edits the captures in place (safe to run again).
//   node scripts/replace-art.mjs <slug>
// Reads public/apps/<slug>/replace.json: { "<file>.png": [{ art, x, y, w, h, radius }] },
// boxes in the capture's pixels, `art` a name in public/art/.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { chromium } from 'playwright'

const [slug] = process.argv.slice(2)
if (!slug) {
  console.error('usage: node scripts/replace-art.mjs <slug>')
  process.exit(1)
}
const dir = join('public', 'apps', slug)
const dataUrl = (file, type) => `data:${type};base64,${readFileSync(file).toString('base64')}`

const browser = await chromium.launch()
const page = await browser.newPage()
for (const [name, boxes] of Object.entries(JSON.parse(readFileSync(join(dir, 'replace.json'), 'utf8')))) {
  const file = join(dir, name)
  const result = await page.evaluate(
    async ({ src, patches }) => {
      const load = async (url) => {
        const img = new Image()
        img.src = url
        await img.decode()
        return img
      }
      const base = await load(src)
      const canvas = Object.assign(document.createElement('canvas'), { width: base.width, height: base.height })
      const g = canvas.getContext('2d')
      g.drawImage(base, 0, 0)
      for (const p of patches) {
        const art = await load(p.url)
        g.save()
        g.beginPath()
        g.roundRect(p.x, p.y, p.w, p.h, p.radius)
        g.clip()
        g.drawImage(art, p.x, p.y, p.w, p.h)
        g.restore()
      }
      return canvas.toDataURL('image/png')
    },
    { src: dataUrl(file, 'image/png'), patches: boxes.map((box) => ({ ...box, url: dataUrl(join('public', 'art', `${box.art}.svg`), 'image/svg+xml') })) },
  )
  writeFileSync(file, Buffer.from(result.split(',')[1], 'base64'))
  console.log(`${file}: ${boxes.length} replaced`)
}
await browser.close()
