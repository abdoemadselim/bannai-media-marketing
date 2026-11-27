// Renders an app's marketplace listing slide(s) to PNG, locally.
//   node scripts/render-listing.mjs <slug> [--lang=ar,en]
// Reads public/apps/<slug>/listing-<lang>.json (see listing-slide.mjs for the
// shape; screenshots sit next to it) and writes out/apps/<slug>/.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { pathToFileURL } from 'node:url'
import { join, resolve } from 'node:path'
import { chromium } from 'playwright'
import { listingSlide, SLIDE } from './lib/listing-slide.mjs'
import { reviewListingCopy } from './lib/review-script.mjs'
import { assertFits } from './lib/fit.mjs'
import { requireBrief } from './lib/brief.mjs'

const [slug, ...rest] = process.argv.slice(2)
if (!slug) {
  console.error('usage: node scripts/render-listing.mjs <slug> [--lang=ar,en]')
  process.exit(1)
}
const opt = Object.fromEntries(rest.map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true] }))
// The intention and solution behind the app come first (.claude/skills/app-brief/SKILL.md).
requireBrief(slug)
const root = resolve('.')
const out = join('out', 'apps', slug)
mkdirSync(out, { recursive: true })

const langs = (opt.lang || 'ar,en').split(',')
// Every language's text is checked for clarity before anything is rendered.
for (const lang of langs) {
  const dir = join('public', 'apps', slug)
  const file = join(dir, `listing-${lang}.json`)
  if (existsSync(file)) reviewListingCopy(dir, lang)
}

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: SLIDE, deviceScaleFactor: 2 })
for (const lang of langs) {
  const file = join('public', 'apps', slug, `listing-${lang}.json`)
  if (!existsSync(file)) {
    console.warn(`skip ${lang}: ${file} not found`)
    continue
  }
  const listing = JSON.parse(readFileSync(file, 'utf8'))
  // `slides` makes a gallery: each entry overrides the shared fields.
  const slides = listing.slides ? listing.slides.map((slide) => ({ ...listing, ...slide })) : [listing]
  for (const [i, slide] of slides.entries()) {
    // From a file:// page, so the screenshots and fonts (file:// URLs) are allowed to load.
    const html = join(mkdtempSync(join(tmpdir(), 'listing-')), 'slide.html')
    writeFileSync(html, listingSlide(root, slide))
    await page.goto(pathToFileURL(html).href, { waitUntil: 'load' })
    await page.evaluate(() => document.fonts.ready)
    await assertFits(page, `${lang} slide ${i + 1}`)
    const suffix = listing.slides ? `-${i + 1}` : ''
    const target = join(out, `${slug}-listing-${lang}${suffix}.png`)
    // A screenshot that hangs once (a busy machine) is taken again rather than failing the run.
    await page.screenshot({ path: target }).catch(() => page.reload({ waitUntil: 'load' }).then(() => page.screenshot({ path: target, timeout: 90_000 })))
    console.log(target)
  }
}
await browser.close()
