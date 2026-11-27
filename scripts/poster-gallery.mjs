// Builds the poster gallery page for an app: every rendered poster, every direction, nothing else.
//   node scripts/poster-gallery.mjs <slug>
// Writes out/apps/<slug>/gallery/index.html, the posters as JPEGs in gallery/img/, and
// gallery/files.json: the `files` map Claude passes to the Artifact tool (with root = the gallery
// folder) to publish it. The artifact's URL is kept in public/apps/<slug>/gallery.json so each run
// updates the same page. Order: directions.json, then Arabic before English, feed (4:5) then story (9:16).
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { DIRECTIONS, directionOut } from './lib/directions.mjs'

const slug = process.argv[2]
if (!slug) {
  console.error('usage: node scripts/poster-gallery.mjs <slug>')
  process.exit(1)
}
const gallery = join('out', 'apps', slug, 'gallery')
rmSync(gallery, { recursive: true, force: true })
mkdirSync(join(gallery, 'img'), { recursive: true })

const LANGS = ['ar', 'en']
const FORMATS = ['4x5', '9x16']
const pattern = new RegExp(`^${slug}-poster-(\\d+)-(ar|en)-(4x5|9x16)\\.png$`)
const files = {}
const sections = []
for (const direction of DIRECTIONS) {
  const dir = directionOut(slug, direction)
  if (!existsSync(dir)) continue
  const posters = readdirSync(dir).map((f) => [f, f.match(pattern)]).filter(([, m]) => m).map(([f, m]) => ({ file: join(dir, f), n: Number(m[1]), lang: m[2], format: m[3] }))
  const groups = LANGS.map((lang) =>
    FORMATS.map((format) => posters.filter((p) => p.lang === lang && p.format === format).sort((a, b) => a.n - b.n)).filter((g) => g.length),
  ).filter((g) => g.length)
  if (!groups.length) continue
  sections.push(
    groups.map((formats) =>
      formats.map((group) =>
        group.map((p) => {
          const name = `img/${direction.id}-${p.lang}-${p.format}-${p.n}.jpg`
          // JPEG keeps the page light: 60 posters as PNG would be far too heavy for one artifact.
          execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '86', p.file, '--out', join(gallery, name)], { stdio: 'ignore' })
          files[name] = name
          return { name, format: p.format, alt: `${direction.name}, ${p.lang === 'ar' ? 'Arabic' : 'English'}, ${p.format === '4x5' ? 'feed' : 'story'} poster ${p.n}` }
        }),
      ),
    ),
  )
}
if (!sections.length) {
  console.error(`no posters in out/apps/${slug}/: render them first (npm run posters -- ${slug})`)
  process.exit(1)
}

const listing = ['listing-en.json', 'props-en.json', 'listing-ar.json', 'props-ar.json'].map((f) => join('public', 'apps', slug, f)).find(existsSync)
const appName = listing ? JSON.parse(readFileSync(listing, 'utf8')).appName : slug
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')

const body = sections
  .map(
    (langs) =>
      `<section class="direction">${langs
        .map(
          (formats) =>
            `<div class="lang">${formats
              .map((group) => `<div class="grid f${group[0].format}">${group.map((p) => `<button class="poster" type="button"><img src="${p.name}" alt="${esc(p.alt)}" loading="lazy" decoding="async"></button>`).join('')}</div>`)
              .join('')}</div>`,
        )
        .join('')}</section>`,
  )
  .join('')

writeFileSync(
  join(gallery, 'index.html'),
  `<title>${esc(appName)} Posters</title>
<meta name="claude:viewport-fit-sides" content="cover">
<style>
/* Layout: the posters are the page. One block per direction, Arabic then English, feed grid then story grid. */
:root {
  --bg: #eef0ea;
  --rule: #d6dbd0;
  --shadow: rgba(20, 39, 28, 0.14);
  --focus: #2f6345;
  --scrim: rgba(14, 22, 17, 0.92);
}
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --bg: #121813; --rule: #263027; --shadow: rgba(0, 0, 0, 0.5); --focus: #8fc4a2; --scrim: rgba(6, 9, 7, 0.94); color-scheme: dark } }
:root[data-theme="dark"] { --bg: #121813; --rule: #263027; --shadow: rgba(0, 0, 0, 0.5); --focus: #8fc4a2; --scrim: rgba(6, 9, 7, 0.94); color-scheme: dark }
body { background: var(--bg); }
main { display: flex; flex-direction: column; gap: 3.5rem; padding-block: 2rem 4rem; padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); max-width: 1400px; margin: 0 auto; box-sizing: border-box; }
.direction { display: flex; flex-direction: column; gap: 2.25rem; }
.direction + .direction { border-top: 1px solid var(--rule); padding-top: 3.5rem; }
.lang { display: flex; flex-direction: column; gap: 1.25rem; }
.grid { display: grid; gap: 1.25rem; }
.f4x5 { grid-template-columns: repeat(auto-fill, minmax(min(100%, 230px), 1fr)); }
.f9x16 { grid-template-columns: repeat(auto-fill, minmax(min(100%, 170px), 1fr)); }
.poster { display: block; padding: 0; border: 0; background: none; cursor: zoom-in; border-radius: 10px; }
.poster img { display: block; width: 100%; height: auto; border-radius: 10px; box-shadow: 0 6px 22px var(--shadow); transition: transform 0.18s ease; }
.f4x5 img { aspect-ratio: 4 / 5; }
.f9x16 img { aspect-ratio: 9 / 16; }
.poster:hover img { transform: translateY(-3px); }
.poster:focus-visible { outline: 3px solid var(--focus); outline-offset: 4px; }
.view { position: fixed; inset: 0; z-index: 20; display: grid; place-items: center; background: var(--scrim); cursor: zoom-out; padding: calc(16px + env(safe-area-inset-top, 0px)) max(16px, env(safe-area-inset-right, 0px)) calc(16px + env(safe-area-inset-bottom, 0px)) max(16px, env(safe-area-inset-left, 0px)); }
.view img { max-width: 100%; max-height: 100%; width: auto; height: auto; border-radius: 10px; }
@media (prefers-reduced-motion: reduce) { .poster img { transition: none; } .poster:hover img { transform: none; } }
</style>
<main>${body}</main>
<div class="view" hidden><img alt=""></div>
<script>
const view = document.querySelector('.view')
const big = view.querySelector('img')
let opener = null
document.querySelectorAll('.poster').forEach((b) => b.addEventListener('click', () => {
  const img = b.querySelector('img')
  big.src = img.src
  big.alt = img.alt
  opener = b
  view.hidden = false
}))
const close = () => { view.hidden = true; opener?.focus() }
view.addEventListener('click', close)
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !view.hidden) close() })
</script>
`,
)
writeFileSync(join(gallery, 'files.json'), JSON.stringify(files, null, 2))
const urlFile = join('public', 'apps', slug, 'gallery.json')
console.log(`${Object.keys(files).length} posters → ${join(gallery, 'index.html')}`)
console.log(existsSync(urlFile) ? `publish to the existing artifact: ${JSON.parse(readFileSync(urlFile, 'utf8')).url}` : 'publish as a new artifact, then save its url in ' + urlFile)
