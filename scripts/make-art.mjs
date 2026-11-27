// Draws product illustrations into public/art/ (flat, no people, no brands), for the `image`
// of drawn pieces (product, list rows, bundles) and for replace-art.mjs.
//   node scripts/make-art.mjs
// Each is 100 x 100 on a soft background, the object kept to the middle. Add an entry and run
// again; it checks every SVG parses, because a browser silently draws nothing for a broken one.
import { mkdirSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright'

const svg = (bg, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><rect width="100" height="100" fill="${bg}"/><ellipse cx="50" cy="90" rx="26" ry="2.6" fill="#000" opacity=".07"/>${body}</svg>`

const ART = {
  perfume: svg('#efe6da', `<rect x="43" y="18" width="14" height="10" rx="2" fill="#c9a46a"/><rect x="46" y="27" width="8" height="7" fill="#d9c3a0"/><rect x="28" y="33" width="44" height="54" rx="10" fill="#f6efe4" stroke="#d8c9b2" stroke-width="1.2"/><rect x="33" y="38" width="34" height="44" rx="7" fill="#e9c98f" opacity=".55"/><rect x="38" y="54" width="24" height="12" rx="2" fill="#fffdf9"/><path d="M42 60h16" stroke="#c9a46a" stroke-width="1.4" stroke-linecap="round"/>`),
  oud: svg('#e9e2d6', `<path d="M40 16h20v8H40z" fill="#3b2a20"/><path d="M36 24h28l4 10v46a6 6 0 0 1-6 6H38a6 6 0 0 1-6-6V34z" fill="#5a3b2a"/><path d="M36 24h28l4 10H32z" fill="#704a35"/><rect x="38" y="48" width="24" height="16" rx="2" fill="#d9b26b"/><path d="M43 56h14" stroke="#5a3b2a" stroke-width="1.4" stroke-linecap="round"/>`),
  mug: svg('#e6ebe4', `<path d="M28 34h36v40a10 10 0 0 1-10 10H38a10 10 0 0 1-10-10z" fill="#fffdf9" stroke="#cfd6cc" stroke-width="1.2"/><path d="M64 44h6a8 8 0 0 1 0 16h-6" fill="none" stroke="#cfd6cc" stroke-width="4"/><rect x="28" y="50" width="36" height="10" fill="#8fb59a"/><path d="M40 28c0-5 4-5 4-10M50 28c0-5 4-5 4-10" fill="none" stroke="#b8c2b5" stroke-width="1.6" stroke-linecap="round"/>`),
  handbag: svg('#f0e4e0', `<path d="M38 36v-6a12 12 0 0 1 24 0v6" fill="none" stroke="#a5624f" stroke-width="3.2"/><path d="M24 38h52l-5 46H29z" fill="#c4775f"/><path d="M24 38h52l-1 8H25z" fill="#b06a54"/><rect x="45" y="50" width="10" height="7" rx="2" fill="#e9c98f"/>`),
  sneaker: svg('#e4e8ee', `<path d="M16 66c0-8 2-18 6-24 6 4 14 6 20 4l8 8c8 4 20 6 30 8 4 1 6 4 6 8v4H16z" fill="#fffdf9" stroke="#c9d0d9" stroke-width="1.2"/><path d="M16 74h70v6H16z" fill="#7d8fa8"/><path d="M42 46l-4 8M48 52l-4 8M54 58l-3 6" stroke="#7d8fa8" stroke-width="2" stroke-linecap="round"/><path d="M60 64c8 2 16 3 26 4" stroke="#e9a35c" stroke-width="3" stroke-linecap="round"/>`),
  watch: svg('#ebe7df', `<rect x="40" y="12" width="20" height="18" rx="4" fill="#8c7a63"/><rect x="40" y="70" width="20" height="18" rx="4" fill="#8c7a63"/><circle cx="50" cy="50" r="22" fill="#d9c3a0"/><circle cx="50" cy="50" r="18" fill="#fffdf9"/><path d="M50 38v12l8 5" stroke="#3a3a3a" stroke-width="2.2" stroke-linecap="round" fill="none"/><rect x="72" y="47" width="5" height="6" rx="1.5" fill="#b9a285"/>`),
  giftbox: svg('#efe4e4', `<rect x="24" y="44" width="52" height="40" rx="4" fill="#d9666f"/><rect x="20" y="34" width="60" height="12" rx="3" fill="#e57b84"/><rect x="45" y="34" width="10" height="50" fill="#f3c66b"/><path d="M50 34c-6-10-18-12-18-4s12 4 18 4c6 0 18 4 18-4s-12-6-18 4" fill="none" stroke="#f3c66b" stroke-width="3"/>`),
  candle: svg('#ece6dc', `<path d="M50 14c5 6 5 11 0 14-5-3-5-8 0-14z" fill="#f3b55f"/><path d="M50 28v6" stroke="#5b4636" stroke-width="1.6"/><rect x="32" y="34" width="36" height="50" rx="6" fill="#fffdf9" stroke="#d8cdbb" stroke-width="1.2"/><rect x="32" y="52" width="36" height="16" fill="#cfe0d4"/><path d="M40 60h20" stroke="#8fb59a" stroke-width="1.6" stroke-linecap="round"/>`),
  coffee: svg('#e9e1d6', `<path d="M30 30h40l-4 54H34z" fill="#7a5238"/><path d="M28 24h44v8H28z" fill="#5d3d29"/><rect x="36" y="46" width="28" height="18" rx="3" fill="#f2e3c9"/><ellipse cx="50" cy="55" rx="5" ry="3.5" fill="#7a5238"/><path d="M50 51.5v7" stroke="#f2e3c9" stroke-width="1"/>`),
  tshirt: svg('#e6e9e6', `<path d="M36 18l-18 10 6 14 8-4v44h36V38l8 4 6-14-18-10c-2 6-8 8-14 8s-12-2-14-8z" fill="#6f9a8a"/><path d="M36 18c2 6 8 8 14 8s12-2 14-8" fill="none" stroke="#5a8272" stroke-width="2"/>`),
  abaya: svg('#e8e6e2', `<path d="M42 14h16l4 8 16 62H22l16-62z" fill="#2b2b30"/><path d="M42 14l8 14 8-14" fill="none" stroke="#4a4a52" stroke-width="1.6"/><path d="M50 28v56" stroke="#3b3b42" stroke-width="1.4"/><path d="M30 60h12M58 60h12" stroke="#b49a6a" stroke-width="2" stroke-linecap="round"/>`),
  skincare: svg('#eee7ee', `<rect x="44" y="14" width="12" height="14" rx="2" fill="#b98fb3"/><rect x="36" y="28" width="28" height="56" rx="8" fill="#fbf6fa" stroke="#dccbd8" stroke-width="1.2"/><rect x="40" y="46" width="20" height="20" rx="3" fill="#e9cfe3"/><circle cx="50" cy="56" r="4" fill="#b98fb3"/>`),
}

mkdirSync('public/art', { recursive: true })
const browser = await chromium.launch()
const page = await browser.newPage()
for (const [name, body] of Object.entries(ART)) {
  const ok = await page.evaluate((src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i.naturalWidth > 0); i.onerror = () => res(false); i.src = 'data:image/svg+xml;base64,' + btoa(src) }), body)
  if (!ok) throw new Error(`public/art/${name}.svg does not parse`)
  writeFileSync(`public/art/${name}.svg`, body)
  console.log(`public/art/${name}.svg`)
}
await browser.close()
