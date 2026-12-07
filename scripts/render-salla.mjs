// Renders the images for an app's Salla App Store page that the listing slides don't cover, locally.
//   node scripts/render-salla.mjs <slug> [--lang=ar]
// Reads public/apps/<slug>/salla-<lang>.json (see .claude/skills/salla-images/SKILL.md) and writes to
// out/apps/<slug>/salla/:
//   benefit-<n>-<lang>.png      800 × 800   Key Benefits (one per `benefits` entry, at least 3)
//   promo-banner-<lang>.png     1400 × 600  Promotional Banner
//   embedded-banner-<lang>.jpg  1200 × 440  Embedded App Banner (JPEG, kept under Salla's 512 KB)
// The screenshots (1600 × 900) are the listing slides: scripts/render-listing.mjs.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'
import { pieces, piecesCss } from './lib/pieces.mjs'
import { requireBrief } from './lib/brief.mjs'

const [slug, ...rest] = process.argv.slice(2)
if (!slug) {
  console.error('usage: node scripts/render-salla.mjs <slug> [--lang=ar]')
  process.exit(1)
}
const opt = Object.fromEntries(rest.map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true] }))
const langs = (opt.lang || 'ar').split(',')
requireBrief(slug)
const root = resolve('.')
const url = (p) => pathToFileURL(join(root, 'public', p)).href
const MAX_EMBEDDED = 512 * 1024

const fontFaces = Object.entries({ Regular: 400, Medium: 500, Bold: 700, Black: 900 })
  .map(([n, w]) => `@font-face{font-family:'Thmanyah Sans';src:url('${url(`fonts/thmanyahsans-${n}.woff2`)}') format('woff2');font-weight:${w}}`)
  .join('')

// A headline line with its accent phrase (taken word for word from the line) in the accent color.
const accented = (line, accent) => {
  const i = accent ? line.indexOf(accent) : -1
  return i < 0 ? line : `${line.slice(0, i)}<em>${accent}</em>${line.slice(i + accent.length)}`
}
// Cards are laid out 460px wide and zoomed to fit their box after the fonts load (fitCards below).
const cards = (list, s) => list.map((p) => `<div class="card">${pieces([p], { single: true, appColor: s.appColor, imageUrl: url })}</div>`).join('')

const base = (s, w, h, body, css) => `<!doctype html><html><head><meta charset="utf-8"><style>
${fontFaces}
*{box-sizing:border-box;margin:0}
html,body{width:${w}px;height:${h}px;overflow:hidden}
body{position:relative;font-family:'Thmanyah Sans',sans-serif}
${piecesCss}
.card{width:460px;flex:none}
.card .piece{box-shadow:0 24px 60px rgba(20,39,28,.22),0 2px 8px rgba(20,39,28,.10)}
em{font-style:normal}
${css}
</style></head><body dir="${s.lang === 'ar' ? 'rtl' : 'ltr'}">${body}</body></html>`

function benefitHtml(s, b) {
  return base(s, 800, 800, `
<div class="top"><img src="${url(s.logo)}"><span>${s.appName}</span></div>
<h1>${b.title[s.lang]}</h1>
<div class="box">${cards(b.pieces, s)}</div>`, `
body{background:radial-gradient(700px 500px at 85% 0%,rgba(243,181,95,.25),transparent 70%),linear-gradient(160deg,#fbf7f0 0%,#f3eadb 100%);color:#1e3a2a;padding:44px 48px;display:flex;flex-direction:column;gap:18px}
.top{display:flex;align-items:center;gap:12px;font-size:26px;font-weight:700}
.top img{height:44px}
h1{font-size:52px;line-height:1.25;font-weight:900}
.box{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;gap:24px}`)
}

function bannerHtml(s, w, h, { sub, count }) {
  const b = s.banner
  const big = h >= 600
  return base(s, w, h, `
<div class="copy">
  <img class="logo" src="${url(s.logoLight || s.logo)}">
  <h1>${b.headline.map((l) => accented(l, b.accent)).join('<br>')}</h1>
  ${sub && b.sub ? `<div class="sub">${b.sub}</div>` : ''}
</div>
<div class="box">${cards(b.pieces.slice(0, count), s)}</div>`, `
body{display:flex;align-items:center;gap:${big ? 56 : 40}px;padding:${big ? '56px 64px' : '36px 48px'};color:#fbf7f0;
  background:radial-gradient(${w * 0.7}px ${h}px at 25% 50%,rgba(74,138,100,.55),transparent 70%),radial-gradient(${w * 0.5}px ${h}px at 95% 0%,rgba(217,139,63,.28),transparent 70%),linear-gradient(180deg,#14271c,#1e3a2a 55%,#14271c)}
.copy{flex:0 0 ${big ? 48 : 52}%;display:flex;flex-direction:column;gap:${big ? 24 : 16}px}
.logo{height:${big ? 92 : 64}px;align-self:flex-start}
h1{font-size:${big ? 60 : 46}px;line-height:1.3;font-weight:900;white-space:nowrap}
h1 em{color:${s.accentColor || '#f3b55f'}}
.sub{font-size:${big ? 28 : 22}px;color:rgba(251,247,240,.82);font-weight:500}
.box{flex:1;min-width:0;align-self:stretch;display:flex;align-items:center;justify-content:center;gap:24px}`)
}

// Zoom each box's cards to fill it (side by side), and report anything that runs past the page.
async function fitAndCheck(page, what) {
  const problems = await page.evaluate(() => {
    for (const box of document.querySelectorAll('.box')) {
      const list = [...box.querySelectorAll('.card')]
      const gap = 24 * (list.length - 1)
      const natural = list.map((c) => c.getBoundingClientRect())
      const w = natural.reduce((a, r) => a + r.width, 0)
      const h = Math.max(...natural.map((r) => r.height))
      const z = Math.min((box.clientWidth - gap) / w, box.clientHeight / h, 1.6)
      list.forEach((c) => { c.style.zoom = z })
    }
    const W = document.documentElement.clientWidth
    const H = document.documentElement.clientHeight
    const bad = []
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect()
      if (r.width && (r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > H + 1)) bad.push(`${el.tagName.toLowerCase()}.${el.className}`)
      if (el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflow === 'hidden') bad.push(`clipped ${el.className}`)
    }
    const h1 = document.querySelector('h1')
    if (h1 && h1.getBoundingClientRect().height > parseFloat(getComputedStyle(h1).lineHeight) * (h1.querySelectorAll('br').length + 1) + 4) bad.push('the headline wraps')
    return [...new Set(bad)]
  })
  if (problems.length) throw new Error(`${what}: ${problems.slice(0, 6).join(', ')}`)
}

const browser = await chromium.launch()
const tmp = mkdtempSync(join(tmpdir(), 'salla-'))
const out = join('out', 'apps', slug, 'salla')
mkdirSync(out, { recursive: true })
for (const lang of langs) {
  const file = join('public', 'apps', slug, `salla-${lang}.json`)
  if (!existsSync(file)) { console.warn(`skip ${lang}: ${file} not found`); continue }
  const s = { lang, ...JSON.parse(readFileSync(file, 'utf8')) }
  if ((s.benefits || []).length < 3) throw new Error(`${file}: Salla needs at least 3 benefits`)
  const shots = [
    ...s.benefits.map((b, i) => ({ name: `benefit-${i + 1}-${lang}.png`, w: 800, h: 800, html: benefitHtml(s, b) })),
    { name: `promo-banner-${lang}.png`, w: 1400, h: 600, html: bannerHtml(s, 1400, 600, { sub: true, count: 2 }) },
    { name: `embedded-banner-${lang}.jpg`, w: 1200, h: 440, html: bannerHtml(s, 1200, 440, { sub: false, count: 1 }), jpeg: true },
  ]
  for (const shot of shots) {
    // Drawn at 2x for sharpness, except the embedded banner (Salla caps it at 512 KB).
    const scale = shot.jpeg ? 1 : 2
    const page = await browser.newPage({ viewport: { width: shot.w, height: shot.h }, deviceScaleFactor: scale })
    const html = join(tmp, shot.name.replace(/\.\w+$/, '.html'))
    writeFileSync(html, shot.html)
    await page.goto(pathToFileURL(html).href, { waitUntil: 'load' })
    await page.evaluate(() => document.fonts.ready)
    await fitAndCheck(page, shot.name)
    const target = join(out, shot.name)
    if (shot.jpeg) {
      for (const quality of [92, 85, 75, 65]) {
        await page.screenshot({ path: target, type: 'jpeg', quality })
        if (statSync(target).size <= MAX_EMBEDDED) break
      }
      if (statSync(target).size > MAX_EMBEDDED) throw new Error(`${target} is over 512 KB`)
    } else {
      await page.screenshot({ path: target })
    }
    await page.close()
    console.log(target)
  }
}
await browser.close()
