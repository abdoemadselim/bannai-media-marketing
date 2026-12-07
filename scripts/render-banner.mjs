// Renders the BannAi YouTube channel banner (channel art), locally, to upload in YouTube Studio.
//   node scripts/render-banner.mjs [--lang=ar,en]
// Writes out/youtube/banner-<lang>.jpg (2560 × 1440, YouTube's size) and banner-<lang>-guides.jpg
// (the same with the safe areas outlined, to check what each device shows).
//
// YouTube crops the one image per device: TV shows all 2560 × 1440, desktop a 2560 × 423 band
// across the middle, phones only the 1546 × 423 centre. So the logo and the line sit in that centre,
// the drawn cards (copied from the BannAi slides, public/apps/bannai/listing-ar.json) on the sides of
// the band, and above and below it (TV only) more cards: the ready solutions at work, and changing or building
// an app in your own words.
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'
import { pieces, piecesCss } from './lib/pieces.mjs'

const W = 2560
// Where the TV-only cards are centred, from the reading start.
const TOPX = [400, 990, 1570, 2160]
const BOTX = [520, 1280, 2040]
const H = 1440
const SAFE = { width: 1546, height: 423 }
const BAND = { top: (H - SAFE.height) / 2, left: (W - SAFE.width) / 2 }

const langs = (process.argv.find((a) => a.startsWith('--lang='))?.split('=')[1] || 'ar,en').split(',')
const root = resolve('.')
const url = (p) => pathToFileURL(join(root, 'public', p)).href
const ar = JSON.parse(readFileSync(join('public/apps/bannai/listing-ar.json'), 'utf8'))
const [prompt, ready] = ar.slides[0].pieces
const [profit, loyalty, bundle, popup] = ar.slides[1].pieces
const [edit] = ar.slides[2].pieces
const [build] = ar.slides[3].pieces
const [built] = ar.slides[4].pieces

const COPY = {
  ar: {
    dir: 'rtl',
    line: ['ابنِ تطبيق متجرك', 'بالذكاء الاصطناعي'],
    sub: 'لمتاجر سلة · بلا مبرمج وبلا كود',
    chips: ['حلول جاهزة', 'عدّلها بكلماتك', 'ابنِ تطبيقك في دقائق'],
    prompt,
    ready: { ...ready, note: undefined },
    above: [profit, loyalty, bundle, popup],
    below: [edit, build, built],
  },
  en: {
    dir: 'ltr',
    line: ["Build your store's app", 'with AI'],
    sub: 'For Salla stores · no developer, no code',
    chips: ['Ready solutions', 'Adjust in your words', 'Build yours in minutes'],
    prompt: {
      ...prompt,
      badge: 'AI-powered',
      title: 'What will you build today?',
      sub: 'Describe your idea and BannAi will help you build it.',
      placeholder: 'Ask BannAi to build an app…',
      suggestions: [
        { icon: 'star', text: 'Photo reviews for my products' },
        { icon: 'gift', text: 'Customer rewards points' },
        { icon: 'clock', text: 'Flash sale countdown' },
        { icon: 'chat', text: 'WhatsApp reply bot' },
      ],
    },
    ready: {
      ...ready,
      note: undefined,
      title: 'Ready solutions',
      rows: [
        { image: 'apps/app/logo.svg', title: 'Your Accountant', sub: 'Your real profit after every cost', pill: 'Enabled' },
        { image: 'apps/app-2/logo.png', title: 'Namaa BannAi', sub: 'Bundles and offers on product pages', pill: 'Enabled' },
        { image: 'apps/app-3/logo.svg', title: 'Walaa BannAi', sub: 'Customer rewards points', pill: 'Enabled' },
        { image: 'apps/app-4/logo.png', title: 'Offers BannAi', sub: 'Pop-ups and bars for visitors', pill: 'Enabled' },
      ],
    },
    above: [
      { ...profit, label: 'Net profit, last 30 days', value: 'SAR 13,535.00', note: 'You made SAR 13,535.00 from SAR 48,620.00 in sales' },
      {
        ...loyalty, title: 'Rewards program', bigLabel: 'Welcome Sarah, your balance', big: '740 points',
        progressLabel: '760 points to Gold level', button: 'Redeem',
        items: [{ icon: 'percent', text: '5% off', value: '100 points' }, { icon: 'truck', text: 'Free shipping', value: '300 points' }],
      },
      {
        ...bundle, title: 'Buy more, save more',
        rows: [
          { selected: true, title: '2 pieces', sub: 'Save SAR 34.80', value: 'SAR 313.20', was: 'SAR 348' },
          { flag: 'Most popular', title: '3 pieces', sub: 'Save SAR 78.30', value: 'SAR 443.70', was: 'SAR 522' },
        ],
      },
      { ...popup, title: 'Welcome to our store', text: '10% off your first order with code', button: 'Shop now' },
    ],
    below: [
      {
        ...edit,
        messages: [
          { me: true, text: 'Add a button to export the supplier order list as a PDF with product name and suggested quantity, and let me edit quantities before exporting' },
          { text: 'I added a button that exports the supplier order list as a PDF with product name and suggested quantity, with editable quantities before export.' },
        ],
        meta: [{ icon: 'clock', text: 'Took 1 min 49 s' }, { icon: 'coin', text: 'Cost 4 credits' }],
        input: 'Ask BannAi to build or change anything…',
      },
      {
        ...build,
        messages: [
          { me: true, text: 'I want an app that collects customer reviews after delivery, shows them all in one place, and lets me approve or reject each one before it goes live' },
          { text: 'I need a few details so the app fits the way you work.' },
        ],
        question: {
          step: 'Question 1 of 4', text: 'How does the review request reach the customer after delivery?',
          options: ['A link sent by message', 'A review form in the store', 'Both'], next: 'Next', skip: 'Skip and start building',
        },
        meta: [{ icon: 'clock', text: 'Took 18 s' }, { icon: 'coin', text: 'Cost 1 credit' }],
      },
      {
        ...built, title: 'Chats',
        rows: [
          { icon: 'star', title: 'Customer reviews', sub: '3 days ago' }, { icon: 'bell', title: 'Stock alerts', sub: '3 days ago' },
          { icon: 'chart', title: 'Sales report', sub: '3 days ago' }, { icon: 'layers', title: 'Product bundles', sub: '3 days ago' },
          { icon: 'gift', title: 'Loyalty points', sub: '3 days ago' }, { icon: 'cart', title: 'Abandoned cart follow-up', sub: '3 days ago' },
        ],
      },
    ],
  },
}

const fontFaces = Object.entries({ Regular: 400, Medium: 500, Bold: 700, Black: 900 })
  .map(([n, w]) => `@font-face{font-family:'Thmanyah Sans';src:url('${url(`fonts/thmanyahsans-${n}.woff2`)}') format('woff2');font-weight:${w}}`)
  .join('')
// A drawn card laid out 460px wide, zoomed to `width`, centred on x with its top at y (zoom scales
// left and top too, so they're divided by it).
const card = (p, { x, y, width, tilt, cls = 'band' }) =>
  `<div class="drawn ${cls}" style="left:${(x - width / 2) / (width / 460)}px;top:${y / (width / 460)}px;width:460px;zoom:${width / 460};transform:rotate(${tilt}deg)">${pieces([p], { single: true, appColor: '#1e3a2a', imageUrl: url })}</div>`


function html(lang, guides) {
  const c = COPY[lang]
  const rtl = c.dir === 'rtl'
  // The prompt card sits on the reading-start side, the ready solutions on the other.
  const startX = rtl ? W - BAND.left / 2 : BAND.left / 2
  const endX = rtl ? BAND.left / 2 : W - BAND.left / 2
  return `<!doctype html><html><head><meta charset="utf-8"><style>
${fontFaces}
*{box-sizing:border-box;margin:0}
html,body{width:${W}px;height:${H}px;overflow:hidden}
body{position:relative;font-family:'Thmanyah Sans',sans-serif;color:#fbf7f0;
  background:radial-gradient(1300px 700px at 50% 50%,rgba(74,138,100,.55) 0%,transparent 70%),
    radial-gradient(900px 600px at ${rtl ? '8%' : '92%'} 0%,rgba(217,139,63,.30) 0%,transparent 70%),
    radial-gradient(900px 600px at ${rtl ? '92%' : '8%'} 100%,rgba(217,139,63,.22) 0%,transparent 70%),
    linear-gradient(180deg,#14271c 0%,#1e3a2a 50%,#14271c 100%)}
.dots{position:absolute;inset:0;background-image:radial-gradient(rgba(251,247,240,.07) 2px,transparent 2px);background-size:44px 44px}
.fade{position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,#14271c 0%,rgba(20,39,28,0) 16%,rgba(20,39,28,0) 84%,#14271c 100%)}
.drawn{position:absolute}
${piecesCss}
.piece{box-shadow:0 30px 70px rgba(0,0,0,.40),0 2px 8px rgba(0,0,0,.15)}
.safe{position:absolute;left:${BAND.left}px;top:${BAND.top}px;width:${SAFE.width}px;height:${SAFE.height}px;display:flex;align-items:center;justify-content:center;gap:${rtl ? 72 : 56}px}
.logo{height:300px;flex:none}
.rule{width:3px;height:250px;background:linear-gradient(180deg,transparent,rgba(243,181,95,.8),transparent);flex:none}
.copy{display:flex;flex-direction:column;gap:22px;max-width:960px}
h1{font-size:${rtl ? 92 : 84}px;line-height:1.12;font-weight:700;white-space:nowrap}
h1 em{font-style:normal;color:#f3b55f}
.sub{font-size:34px;color:rgba(251,247,240,.82);font-weight:500}
.chips{display:flex;gap:16px;flex-wrap:nowrap}
.chip{display:flex;align-items:center;gap:12px;background:rgba(251,247,240,.10);border:1.5px solid rgba(243,181,95,.45);border-radius:99px;padding:10px ${rtl ? 26 : 22}px;font-size:${rtl ? 31 : 27}px;font-weight:500;white-space:nowrap}
.chip i{width:12px;height:12px;border-radius:50%;background:#d98b3f;flex:none}
.g{position:absolute;border:4px dashed;pointer-events:none}
.g span{position:absolute;top:6px;inset-inline-start:10px;font:700 28px sans-serif;background:rgba(0,0,0,.6);padding:2px 10px}
</style></head><body dir="${c.dir}">
<div class="dots"></div>
${c.above.map((p, i) => card(p, { x: rtl ? W - TOPX[i] : TOPX[i], y: 0, width: 360, tilt: [-3, 2, -2, 3][i], cls: 'above' })).join('')}
${c.below.map((p, i) => card(p, { x: rtl ? W - BOTX[i] : BOTX[i], y: BAND.top + SAFE.height + 70, width: 470, tilt: [2, -2, 3][i], cls: 'below' })).join('')}
<div class="fade"></div>
${card(c.prompt, { x: startX, y: BAND.top, width: 350, tilt: rtl ? 3 : -3 })}
${card(c.ready, { x: endX, y: BAND.top, width: 390, tilt: rtl ? -3 : 3 })}
<div class="safe">
  <img class="logo" src="${url('logo-light.svg')}">
  <div class="rule"></div>
  <div class="copy">
    <h1>${c.line[0]}<br><em>${c.line[1]}</em></h1>
    <div class="sub">${c.sub}</div>
    <div class="chips">${c.chips.map((t) => `<div class="chip"><i></i>${t}</div>`).join('')}</div>
  </div>
</div>
${guides ? `<div class="g" style="left:0;top:${BAND.top}px;width:${W}px;height:${SAFE.height}px;border-color:#5ad"><span>desktop</span></div>
<div class="g" style="left:${BAND.left}px;top:${BAND.top}px;width:${SAFE.width}px;height:${SAFE.height}px;border-color:#f55"><span>all devices</span></div>` : ''}
</body></html>`
}

const out = join('out', 'youtube')
mkdirSync(out, { recursive: true })
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: W, height: H } })
const dir = mkdtempSync(join(tmpdir(), 'banner-'))
for (const lang of langs) {
  for (const guides of [false, true]) {
    const file = join(dir, `${lang}${guides ? '-g' : ''}.html`)
    writeFileSync(file, html(lang, guides))
    await page.goto(pathToFileURL(file).href, { waitUntil: 'load' })
    await page.evaluate(() => document.fonts.ready)
    // Fail rather than fall back to a system font: the headline's face must have loaded.
    const faces = await page.evaluate(() => [...document.fonts].map((f) => `${f.family} ${f.weight} ${f.status}`))
    if (!faces.includes('"Thmanyah Sans" 700 loaded') && !faces.includes('Thmanyah Sans 700 loaded')) throw new Error(`${lang}: Thmanyah Sans Bold didn't load: ${faces.join(', ')}`)
    console.log(faces.join(', '))
    // Centre each card in the desktop band, and fail if one runs into the all-devices area.
    const side = await page.evaluate(({ top, height, left, width }) => {
      const bad = []
      for (const el of document.querySelectorAll('.drawn.above')) {
        const r = el.getBoundingClientRect()
        el.style.top = `${parseFloat(el.style.top) + (top - 70 - r.bottom) / parseFloat(el.style.zoom)}px`
      }
      for (const el of document.querySelectorAll('.drawn.below')) {
        if (el.getBoundingClientRect().top < top + height + 40) bad.push('a card below runs into the band')
      }
      for (const el of document.querySelectorAll('.drawn.band')) {
        const r = el.getBoundingClientRect()
        el.style.top = `${parseFloat(el.style.top) + (top + (height - r.height) / 2 - r.top) / (parseFloat(el.style.zoom) || 1)}px`
        const n = el.getBoundingClientRect()
        if (n.right > left && n.left < left + width) bad.push(`${Math.round(n.left)}-${Math.round(n.right)} ${Math.round(n.top)}-${Math.round(n.bottom)}`)
        if (n.top < top - 1 || n.bottom > top + height + 1) bad.push(`taller than the band: ${el.textContent.slice(0, 30)}`)
      }
      return bad
    }, { top: BAND.top, height: SAFE.height, left: BAND.left, width: SAFE.width })
    if (side.length) throw new Error(`${lang}: card out of place: ${side.join(' | ')}`)
    // Nothing in the centre may wrap or run out of the all-devices area.
    const over = await page.evaluate(() => {
      const s = document.querySelector('.safe').getBoundingClientRect()
      return [...document.querySelectorAll('.safe *')].filter((el) => {
        const r = el.getBoundingClientRect()
        return r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 1 || r.bottom > s.bottom + 1
      }).map((el) => el.className || el.tagName)
    })
    if (over.length) throw new Error(`${lang}: runs past the safe area: ${over.join(', ')}`)
    const target = join(out, `banner-${lang}${guides ? '-guides' : ''}.jpg`)
    await page.screenshot({ path: target, type: 'jpeg', quality: 90 })
    console.log(target)
  }
}
await browser.close()
