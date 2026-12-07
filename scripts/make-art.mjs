// Draws product illustrations into public/art/ (no people, no brands), for the `image` of drawn
// pieces (product, list rows, bundles, pickers) and for replace-art.mjs.
//   node scripts/make-art.mjs
// Style: rich and colorful, never flat or dull. Each product has saturated colors with a light-to-shadow
// gradient, a highlight, real detail (folds, seams, labels, patterns), on a soft tinted background with
// a cast shadow. 100 x 100, the object kept to the middle. Add an entry and run again; it checks every
// SVG parses (a browser silently draws nothing for a broken one) and writes a contact sheet to
// out/art-sheet.png to look at before using new art.
import { mkdirSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright'

// Gradient ids are prefixed with the product name so two drawings never share one.
const lin = (id, stops, x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`
const rad = (id, inner, outer) => `<radialGradient id="${id}" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="${inner}"/><stop offset="1" stop-color="${outer}"/></radialGradient>`

const svg = (name, { bg: [bgIn, bgOut], defs = '', body, shadow = 0.16 }) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><defs>${rad(`${name}-bg`, bgIn, bgOut)}${lin(`${name}-gloss`, [[0, '#fff', 0.55], [1, '#fff', 0]], 1, 1)}${defs}</defs><rect width="100" height="100" fill="url(#${name}-bg)"/><ellipse cx="50" cy="91" rx="28" ry="3.4" fill="#2a1d14" opacity="${shadow}"/>${body}</svg>`

const hanger = (c = '#8a7a66') => `<path d="M50 13.5c0-3.6 5.4-3.6 4.9 0-.3 1.9-2.7 2-2.7 4M33.5 23.5 50 17.6l16.5 5.9" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`

// A dress on a hanger: fitted bodice with short sleeves, a belt, and a flared skirt with folds.
function dress(name, { bg, light, mid, dark, belt, pattern = '' }) {
  const shape = 'M42.5 22q7.5 4.4 15 0l9.5 5.2 7.6 26.8-6.6 2.4-7.4-17.6v11.6l14.2 40.8q-24.8 7.6-49.6 0l14.2-40.8V38.8l-7.4 17.6-6.6-2.4 7.6-26.8z'
  return svg(name, {
    bg,
    defs: `${lin(`${name}-f`, [[0, light], [0.55, mid], [1, dark]], 1, 1)}${lin(`${name}-fold`, [[0, dark, 0], [0.5, dark, 0.55], [1, dark, 0]], 1, 0)}<clipPath id="${name}-c"><path d="${shape}"/></clipPath>`,
    body: `${hanger()}<path d="${shape}" fill="url(#${name}-f)"/><g clip-path="url(#${name}-c)">${pattern}<path d="M38 56 31 92h7l5-36zM51 56l-1 37h5l-1-37zM62 56l7 37h6l-9-37z" fill="url(#${name}-fold)"/><path d="M36 24c4 2 6 10 5 30l-4 40-9-2z" fill="url(#${name}-gloss)" opacity=".7"/><rect x="36" y="48.6" width="28" height="4.6" rx="1.4" fill="${belt}"/><circle cx="50" cy="50.9" r="2.1" fill="#fff6e0" stroke="${dark}" stroke-width=".6"/><path d="M42.5 22q7.5 4.4 15 0" fill="none" stroke="${dark}" stroke-width="1.2" opacity=".6"/></g>`,
  })
}
const dots = (c) => Array.from({ length: 30 }, (_, i) => `<circle cx="${28 + (i % 6) * 9 + ((Math.floor(i / 6) % 2) * 4.5)}" cy="${26 + Math.floor(i / 6) * 13}" r="1.6" fill="${c}"/>`).join('')
const flowers = (petal, center) =>
  [[38, 30], [58, 34], [46, 44], [36, 64], [56, 62], [46, 78], [64, 80], [30, 84]]
    .map(([x, y]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((r) => `<ellipse rx="1.5" ry="2.6" cy="-2.2" fill="${petal}" transform="rotate(${r})"/>`).join('')}<circle r="1.2" fill="${center}"/></g>`)
    .join('')

const ART = {
  'dress-sage': dress('dress-sage', { bg: ['#f1f7ee', '#d7e8d2'], light: '#a8dcae', mid: '#5fae74', dark: '#2f7148', belt: '#e8b84a', pattern: flowers('#ffffff', '#f6c453') }),
  'dress-pink': dress('dress-pink', { bg: ['#fff3f6', '#fbd6e1'], light: '#ffb3cb', mid: '#f0628f', dark: '#b8325f', belt: '#ffffff', pattern: dots('#ffffff') }),
  'dress-taupe': dress('dress-taupe', { bg: ['#fbf4ea', '#f0dcc1'], light: '#f2c58f', mid: '#d58b45', dark: '#94541f', belt: '#5a2e12' }),
  'dress-blue': dress('dress-blue', { bg: ['#eef4ff', '#cfdcfb'], light: '#9dbcff', mid: '#4a7bec', dark: '#2348a8', belt: '#f4c64e', pattern: dots('#dbe7ff') }),
  'dress-red': dress('dress-red', { bg: ['#fff1ee', '#fbd3cb'], light: '#ff9f8f', mid: '#e8473b', dark: '#9f1f1a', belt: '#1f1a1a', pattern: flowers('#ffd9d2', '#ffd36b') }),

  blouse: svg('blouse', {
    bg: ['#fffaf0', '#f6e6c4'],
    defs: lin('blouse-f', [[0, '#fff1c9'], [0.6, '#f7c95c'], [1, '#d2961f']], 1, 1),
    body: `${hanger()}<path d="M40 22.5q10 6 20 0l14 7 6 24-8 3-6-14v40q-16 5-32 0V42.5l-6 14-8-3 6-24z" fill="url(#blouse-f)"/><path d="M40 22.5l10 13 10-13" fill="none" stroke="#b07a12" stroke-width="1.4" stroke-linejoin="round"/><path d="M50 35.5v45" stroke="#b07a12" stroke-width="1" opacity=".7"/>${[44, 54, 64, 74].map((y) => `<circle cx="50" cy="${y}" r="1.4" fill="#fffaf0" stroke="#b07a12" stroke-width=".5"/>`).join('')}<path d="M37 26c3 4 4 14 3 40l-4 15-2-1z" fill="url(#blouse-gloss)"/><path d="M28 54l8-3M64 51l8 3" stroke="#b07a12" stroke-width="1.6" stroke-linecap="round"/>`,
  }),
  jacket: svg('jacket', {
    bg: ['#f0f5fb', '#d2deec'],
    defs: lin('jacket-f', [[0, '#7fa6d6'], [0.55, '#3d6aa6'], [1, '#1f3d6b']], 1, 1),
    body: `${hanger()}<path d="M39 22.5h22l14 7 6 46-8 2-5-30v38H32V47.5l-5 30-8-2 6-46z" fill="url(#jacket-f)"/><path d="M39 22.5 50 46l11-23.5M50 46v40" fill="none" stroke="#16304f" stroke-width="1.4"/><path d="M39 22.5 44 38l6 8M61 22.5 56 38l-6 8" fill="#dfe8f3" opacity=".9"/>${[54, 64, 74].map((y) => `<circle cx="53" cy="${y}" r="1.5" fill="#f2c45c"/>`).join('')}<rect x="35" y="62" width="9" height="6" rx="1" fill="#2c5590"/><rect x="56" y="62" width="9" height="6" rx="1" fill="#2c5590"/><path d="M34 26c3 5 3 20 2 58h-3z" fill="url(#jacket-gloss)"/>`,
  }),
  abaya: svg('abaya', {
    bg: ['#f7f3ee', '#e6dccd'],
    defs: lin('abaya-f', [[0, '#5a5566'], [0.5, '#2b2833'], [1, '#141219']], 1, 1),
    body: `${hanger('#9a8a72')}<path d="M41 22.5h18l5 7 15 56q-29 6-58 0l15-56z" fill="url(#abaya-f)"/><path d="M41 22.5 50 35l9-12.5" fill="none" stroke="#d4af6a" stroke-width="1.6"/><path d="M50 35v53" stroke="#d4af6a" stroke-width="1.3"/><path d="M27 70q11-3 16 0M57 70q5-3 16 0" fill="none" stroke="#d4af6a" stroke-width="2" stroke-linecap="round"/>${[44, 52, 60].map((y) => `<path d="M48 ${y}h4" stroke="#e7c787" stroke-width="1.2" stroke-linecap="round"/>`).join('')}<path d="M40 27c-3 10-8 30-12 56h4l9-55z" fill="url(#abaya-gloss)" opacity=".5"/>`,
  }),
  tshirt: svg('tshirt', {
    bg: ['#eefaf7', '#cdeee6'],
    defs: lin('tshirt-f', [[0, '#7fe0c8'], [0.55, '#21b08e'], [1, '#0f7a60']], 1, 1),
    body: `<path d="M36 20 17 30.5l7 15 8.5-4.2V84h35V41.3l8.5 4.2 7-15L64 20q-3 7.5-14 7.5T36 20z" fill="url(#tshirt-f)"/><path d="M36 20q3 7.5 14 7.5T64 20" fill="none" stroke="#0b5f4a" stroke-width="2.2"/><path d="M38 52h24" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/><path d="M42 59h16" stroke="#ffd166" stroke-width="3" stroke-linecap="round"/><path d="M34 44c3 4 3 22 2 38h-3V43z" fill="url(#tshirt-gloss)"/>`,
  }),
  perfume: svg('perfume', {
    bg: ['#fdf4fb', '#f1d5ea'],
    defs: `${lin('perfume-glass', [[0, '#fbe3f3'], [0.5, '#e98fc8'], [1, '#a8417f']], 1, 1)}${lin('perfume-cap', [[0, '#ffe7a3'], [0.5, '#d8a53b'], [1, '#8f6417']], 1, 0)}`,
    body: `<rect x="41" y="14" width="18" height="12" rx="2.5" fill="url(#perfume-cap)"/><rect x="45.5" y="25.5" width="9" height="7" fill="#c99a3e"/><rect x="26" y="32" width="48" height="56" rx="12" fill="url(#perfume-glass)"/><rect x="31" y="37" width="38" height="46" rx="8" fill="#fff" opacity=".18"/><rect x="36" y="53" width="28" height="15" rx="3" fill="#fff8fc"/><path d="M41 58.5h18M44 63h12" stroke="#a8417f" stroke-width="1.4" stroke-linecap="round"/><path d="M30 38c0 14 1 30 4 46" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55"/>`,
  }),
  oud: svg('oud', {
    bg: ['#fbf3e6', '#ecd4ae'],
    defs: `${lin('oud-b', [[0, '#a8663d'], [0.55, '#6b3a1f'], [1, '#3a1e0f']], 1, 1)}${lin('oud-g', [[0, '#ffe4a1'], [1, '#c48f2c']], 1, 0)}`,
    body: `<rect x="39" y="13" width="22" height="9" rx="2" fill="url(#oud-g)"/><path d="M35 22h30l5 11v47a7 7 0 0 1-7 7H37a7 7 0 0 1-7-7V33z" fill="url(#oud-b)"/><path d="M35 22h30l5 11H30z" fill="#8a4c28"/><rect x="36" y="46" width="28" height="20" rx="3" fill="url(#oud-g)"/><path d="M50 50l3 6-3 6-3-6z" fill="#6b3a1f"/><path d="M34 36c0 14 0 30 2 46" stroke="#e8b27e" stroke-width="2.4" stroke-linecap="round" opacity=".55"/>`,
  }),
  mug: svg('mug', {
    bg: ['#effaf3', '#cfeedb'],
    defs: lin('mug-f', [[0, '#ffffff'], [1, '#dfe9e2']], 1, 0),
    body: `<path d="M26 34h40v40a12 12 0 0 1-12 12H38a12 12 0 0 1-12-12z" fill="url(#mug-f)" stroke="#b8cbbd" stroke-width="1"/><path d="M66 44h6a9 9 0 0 1 0 18h-6" fill="none" stroke="#2fa36b" stroke-width="5" stroke-linecap="round"/><rect x="26" y="48" width="40" height="13" fill="#2fa36b"/><path d="M38 54.5h16" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M38 28c0-5 4-5 4-10M48 28c0-5 4-5 4-10M58 28c0-5 4-5 4-10" fill="none" stroke="#a9c7b2" stroke-width="1.8" stroke-linecap="round"/><path d="M30 38v8M30 64v8" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>`,
  }),
  handbag: svg('handbag', {
    bg: ['#fff3ef', '#f8d3c6'],
    defs: lin('handbag-f', [[0, '#ff9a7a'], [0.55, '#e0553a'], [1, '#9e2f1c']], 1, 1),
    body: `<path d="M37 37v-7a13 13 0 0 1 26 0v7" fill="none" stroke="#7a2416" stroke-width="3.6" stroke-linecap="round"/><path d="M22 38h56l-5.5 47h-45z" fill="url(#handbag-f)"/><path d="M22 38h56l-1 9H23z" fill="#c24128"/><rect x="44" y="47" width="12" height="9" rx="2.2" fill="#f7c95c" stroke="#9e6d10" stroke-width=".8"/><path d="M27 52l-2 30" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".5"/><path d="M28 80h44" stroke="#7a2416" stroke-width="1" stroke-dasharray="2 2" opacity=".7"/>`,
  }),
  sneaker: svg('sneaker', {
    bg: ['#eef3ff', '#d3defa'],
    defs: lin('sneaker-f', [[0, '#ffffff'], [1, '#e3e9f5']]),
    body: `<path d="M14 66c0-9 2-19 6-25 6 4 14 6 21 4l8 8c9 4 21 6 31 8 5 1 7 4 7 8v5H14z" fill="url(#sneaker-f)" stroke="#bdc8de" stroke-width="1"/><path d="M14 74h73v7H14z" fill="#ff5a5f"/><path d="M14 79h73v2H14z" fill="#c9343a"/><path d="M41 45l-4 9M47 51l-4 9M53 57l-3 7" stroke="#3d5afe" stroke-width="2.2" stroke-linecap="round"/><path d="M58 62c9 2 17 3 28 5l1 5H52z" fill="#3d5afe"/><path d="M20 44c3 6 4 14 4 22" stroke="#3d5afe" stroke-width="3" stroke-linecap="round"/>`,
  }),
  watch: svg('watch', {
    bg: ['#f3f6fb', '#d9e1ee'],
    defs: `${lin('watch-s', [[0, '#3a4a66'], [1, '#1b2436']])}${lin('watch-c', [[0, '#ffe6a6'], [0.5, '#d9a33a'], [1, '#8f6214']], 1, 1)}`,
    body: `<rect x="40" y="10" width="20" height="20" rx="4" fill="url(#watch-s)"/><rect x="40" y="70" width="20" height="20" rx="4" fill="url(#watch-s)"/><circle cx="50" cy="50" r="23" fill="url(#watch-c)"/><circle cx="50" cy="50" r="18.5" fill="#14213d"/>${[0, 90, 180, 270].map((r) => `<rect x="49.2" y="33.5" width="1.6" height="4" fill="#ffd36b" transform="rotate(${r} 50 50)"/>`).join('')}<path d="M50 38.5V50l8 5" stroke="#fff" stroke-width="2.2" stroke-linecap="round" fill="none"/><circle cx="50" cy="50" r="1.6" fill="#ffd36b"/><rect x="72.5" y="46.5" width="5" height="7" rx="1.5" fill="#c4912f"/><path d="M36 40a17 17 0 0 1 10-8" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".45" fill="none"/>`,
  }),
  giftbox: svg('giftbox', {
    bg: ['#fff1f4', '#fbd0da'],
    defs: `${lin('giftbox-f', [[0, '#ff7f9a'], [1, '#c8264b']], 1, 1)}${lin('giftbox-r', [[0, '#ffe08a'], [1, '#e0a412']], 1, 0)}`,
    body: `<rect x="23" y="45" width="54" height="41" rx="4" fill="url(#giftbox-f)"/><rect x="19" y="34" width="62" height="13" rx="3" fill="#ff8fa6"/><rect x="45" y="34" width="10" height="52" fill="url(#giftbox-r)"/><path d="M50 34c-7-11-20-13-20-4s13 4 20 4c7 0 20 5 20-4s-13-7-20 4" fill="none" stroke="#f2b318" stroke-width="3.4" stroke-linejoin="round"/><path d="M27 50v32" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".45"/>`,
  }),
  candle: svg('candle', {
    bg: ['#fff7ec', '#f7dfc0'],
    defs: `${lin('candle-flame', [[0, '#fff3b0'], [1, '#ff8a1f']])}${lin('candle-jar', [[0, '#ffffff'], [1, '#efe4d4']], 1, 0)}`,
    body: `<circle cx="50" cy="22" r="10" fill="#ffd27a" opacity=".35"/><path d="M50 12c6 7 6 12 0 16-6-4-6-9 0-16z" fill="url(#candle-flame)"/><path d="M50 28v6" stroke="#4a3426" stroke-width="1.6"/><rect x="30" y="34" width="40" height="52" rx="7" fill="url(#candle-jar)" stroke="#e0cfb6" stroke-width="1"/><rect x="30" y="52" width="40" height="18" fill="#9b6dd6"/><path d="M38 61h24" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M34 38v44" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>`,
  }),
  coffee: svg('coffee', {
    bg: ['#fbf3ea', '#eed8bf'],
    defs: lin('coffee-f', [[0, '#b07a52'], [1, '#5c341c']], 1, 1),
    body: `<path d="M29 30h42l-4.5 56h-33z" fill="url(#coffee-f)"/><path d="M27 23h46v9H27z" fill="#3f2312"/><rect x="35" y="45" width="30" height="21" rx="3" fill="#fff4e0"/><ellipse cx="50" cy="55.5" rx="6" ry="4.2" fill="#7a4628"/><path d="M50 51.5v8" stroke="#fff4e0" stroke-width="1.1"/><path d="M33 34l3 48" stroke="#e7bf98" stroke-width="2.4" stroke-linecap="round" opacity=".5"/><path d="M35 72h30" stroke="#e8a33d" stroke-width="3"/>`,
  }),
  // The accounting app's cover (real profit after every cost): a piggy bank, gold coins and a parcel.
  piggybank: svg('piggybank', {
    bg: ['#f2faf4', '#d4ecdb'],
    defs: `${lin('piggybank-f', [[0, '#ffc2d4'], [0.55, '#f27aa0'], [1, '#c2416c']], 1, 1)}${lin('piggybank-coin', [[0, '#fff0b0'], [0.5, '#f2c23e'], [1, '#b8860b']], 1, 1)}${lin('piggybank-box', [[0, '#e9c08a'], [1, '#b57d3f']], 1, 1)}`,
    body: `<rect x="62" y="40" width="26" height="22" rx="2" fill="url(#piggybank-box)"/><path d="M62 47h26" stroke="#8f5e2a" stroke-width="1.2"/><rect x="72" y="40" width="6" height="22" fill="#d9a865"/><path d="M28 60l-2 14h7l1-11M58 61l1 13h-7l-1-11" fill="#c2416c"/><ellipse cx="44" cy="56" rx="24" ry="19" fill="url(#piggybank-f)"/><path d="M33 39l-4-9 10 5z" fill="#e8668f"/><ellipse cx="22" cy="58" rx="6" ry="5.4" fill="#f59bb7" stroke="#c2416c" stroke-width="1"/><circle cx="20.4" cy="57.6" r="1" fill="#8a2346"/><circle cx="23.6" cy="57.6" r="1" fill="#8a2346"/><circle cx="31" cy="49" r="1.9" fill="#3a1424"/><rect x="38" y="38.5" width="12" height="2.6" rx="1.3" fill="#8a2346"/><path d="M68 52q6-1 4 5" fill="none" stroke="#c2416c" stroke-width="1.8" stroke-linecap="round"/><path d="M30 46c-3 6-3 14 2 20" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".55" fill="none"/>${[[44, 22], [40, 14]].map(([x, y]) => `<g><ellipse cx="${x}" cy="${y}" rx="6" ry="6" fill="url(#piggybank-coin)" stroke="#a37508" stroke-width=".8"/><path d="M${x} ${y - 3}v6" stroke="#a37508" stroke-width="1.2" stroke-linecap="round"/></g>`).join('')}${[0, 1, 2].map((i) => `<ellipse cx="80" cy="${84 - i * 4}" rx="8" ry="2.6" fill="url(#piggybank-coin)" stroke="#a37508" stroke-width=".7"/>`).join('')}`,
  }),
  skincare: svg('skincare', {
    bg: ['#f6f2ff', '#ddd2fa'],
    defs: lin('skincare-f', [[0, '#ffffff'], [1, '#ece4fb']], 1, 0),
    body: `<rect x="43" y="12" width="14" height="15" rx="2.5" fill="#8b5cf6"/><rect x="34" y="27" width="32" height="59" rx="9" fill="url(#skincare-f)" stroke="#cdbdf2" stroke-width="1"/><rect x="38" y="45" width="24" height="24" rx="4" fill="#c4b0fb"/><circle cx="50" cy="57" r="5" fill="#8b5cf6"/><path d="M47.5 57h5M50 54.5v5" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/><path d="M38 31v50" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".9"/>`,
  }),
}

mkdirSync('public/art', { recursive: true })
mkdirSync('out', { recursive: true })
const browser = await chromium.launch()
const page = await browser.newPage({ deviceScaleFactor: 2 })
for (const [name, body] of Object.entries(ART)) {
  const ok = await page.evaluate((src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i.naturalWidth > 0); i.onerror = () => res(false); i.src = 'data:image/svg+xml;base64,' + btoa(src) }), body)
  if (!ok) throw new Error(`public/art/${name}.svg does not parse`)
  writeFileSync(`public/art/${name}.svg`, body)
  console.log(`public/art/${name}.svg`)
}
// A contact sheet at card size, to check the art before it goes into a card.
await page.setContent(`<body style="margin:0;padding:16px;background:#fff;display:grid;grid-template-columns:repeat(6,160px);gap:12px">${Object.keys(ART).map((n) => `<img src="data:image/svg+xml;base64,${Buffer.from(ART[n]).toString('base64')}" width="160" height="160" style="border-radius:18px">`).join('')}</body>`)
await page.screenshot({ path: 'out/art-sheet.png', fullPage: true })
console.log('out/art-sheet.png')
await browser.close()
