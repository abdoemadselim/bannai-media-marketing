// Renders an app's marketplace card cover, locally, to upload in the admin panel.
//   node scripts/render-cover.mjs <slug> [--lang=ar]
// Reads public/apps/<slug>/listing-<lang>.json (see cover-image.mjs) and writes
// out/apps/<slug>/<slug>-cover.jpg (3200 × 1040).
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'
import { COVER, coverImage } from './lib/cover-image.mjs'

const [slug, ...rest] = process.argv.slice(2)
if (!slug) {
  console.error('usage: node scripts/render-cover.mjs <slug> [--lang=ar]')
  process.exit(1)
}
const lang = rest.find((a) => a.startsWith('--lang='))?.split('=')[1] || 'ar'
const listing = JSON.parse(readFileSync(join('public', 'apps', slug, `listing-${lang}.json`), 'utf8'))
const out = join('out', 'apps', slug)
mkdirSync(out, { recursive: true })

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: COVER, deviceScaleFactor: 2 })
// From a file:// page, so the captures (file:// URLs) are allowed to load.
const html = join(mkdtempSync(join(tmpdir(), 'cover-')), 'cover.html')
writeFileSync(html, coverImage(resolve('.'), listing))
await page.goto(pathToFileURL(html).href, { waitUntil: 'load' })
await page.evaluate(async () => {
  await document.fonts.ready
  const urls = [...document.querySelectorAll('[style*="background-image"]')].map((el) => getComputedStyle(el).backgroundImage.slice(5, -2))
  await Promise.all(urls.map((u) => new Promise((ok) => { const i = new Image(); i.onload = i.onerror = ok; i.src = u })))
})
const target = join(out, `${slug}-cover.jpg`)
await page.screenshot({ path: target, type: 'jpeg', quality: 90 })
console.log(target)
await browser.close()
