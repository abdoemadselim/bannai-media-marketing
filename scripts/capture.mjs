// Shoots a running app for its listing, locally.
//   node scripts/capture.mjs <url> <slug> --paths=/,/orders [--lang=ar] [--cookie="a=b; c=d"] [--profile=.profile --headed]
// Login: --profile keeps a Chromium profile between runs; run once with --headed,
// sign in by hand, and later runs reuse the session.
// Writes public/apps/<slug>/NN-desktop.png (2x) and capture.json: per shot, its
// size and the components worth cropping (cards, tables, dialogs), all in the
// screenshot's own pixels so they can go straight into listing-<lang>.json.
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { chromium } from 'playwright'

const [url, slug, ...rest] = process.argv.slice(2)
if (!url || !slug) {
  console.error('usage: node scripts/capture.mjs <url> <slug> --paths=/,/orders [--cookie="a=b; c=d"] [--lang=ar]')
  process.exit(1)
}
const opt = Object.fromEntries(rest.map((a) => { const [k, ...v] = a.replace(/^--/, '').split('='); return [k, v.length ? v.join('=') : true] }))
const paths = (opt.paths || '/').split(',')
const SCALE = 2
const dir = join('public', 'apps', slug)
mkdirSync(dir, { recursive: true })

const origin = new URL(url).origin
const contextOptions = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: SCALE, locale: opt.lang === 'en' ? 'en-US' : 'ar-SA' }
const context = opt.profile
  ? await chromium.launchPersistentContext(String(opt.profile), { ...contextOptions, headless: !opt.headed })
  : await (await chromium.launch()).newContext(contextOptions)
if (opt.cookie) {
  const cookies = String(opt.cookie).split(';').map((pair) => {
    const [name, ...value] = pair.trim().split('=')
    return { name, value: value.join('='), url: origin }
  })
  await context.addCookies(cookies)
}

// Visible, card-like boxes: bordered, rounded or shadowed, a sensible size, and
// not inside a bigger one already taken. Runs in the page.
const findComponents = () => {
  const boxes = []
  for (const el of document.querySelectorAll('main *, [role="dialog"], [role="dialog"] *, body > div > div')) {
    const r = el.getBoundingClientRect()
    if (r.width < 240 || r.width > 900 || r.height < 110 || r.height > 760) continue
    if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue
    const s = getComputedStyle(el)
    const framed = parseFloat(s.borderTopWidth) > 0 || s.boxShadow !== 'none' || el.matches('table, [role="dialog"]')
    if (!framed || (parseFloat(s.borderTopLeftRadius) < 6 && !el.matches('table'))) continue
    boxes.push({ x: r.left, y: r.top, w: r.width, h: r.height, tag: el.tagName.toLowerCase(), text: (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 80) })
  }
  const inside = (a, b) => a !== b && a.x >= b.x - 1 && a.y >= b.y - 1 && a.x + a.w <= b.x + b.w + 1 && a.y + a.h <= b.y + b.h + 1
  return boxes.filter((a) => !boxes.some((b) => inside(a, b))).sort((a, b) => b.w * b.h - a.w * a.h).slice(0, 8)
}

const shots = []
const page = await context.newPage()
for (const [i, path] of paths.entries()) {
  const file = `${String(i + 1).padStart(2, '0')}-desktop.png`
  await page.goto(new URL(path, url).href, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  const components = await page.evaluate(findComponents)
  await page.screenshot({ path: join(dir, file) })
  shots.push({
    path,
    src: `apps/${slug}/${file}`,
    width: 1440 * SCALE,
    height: 900 * SCALE,
    components: components.map((c) => ({ ...c, x: Math.round(c.x * SCALE), y: Math.round(c.y * SCALE), w: Math.round(c.w * SCALE), h: Math.round(c.h * SCALE) })),
  })
  console.log(`${file}  ${path}  ${components.length} components`)
}
writeFileSync(join(dir, 'capture.json'), JSON.stringify({ url, slug, shots }, null, 2))
await context.close()
