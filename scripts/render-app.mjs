// Renders one standalone app's ads and posters from its props files.
//   node scripts/render-app.mjs <slug> [--lang=ar,en] [--formats=4x5,9x16,16x9] [--no-video] [--no-posters]
// Reads public/apps/<slug>/props-<lang>.json (written by the salla-standalone
// skill, screenshots next to it) and writes out/apps/<slug>/.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { reviewAppCopy } from './lib/review-script.mjs'

const [slug, ...rest] = process.argv.slice(2)
if (!slug) {
  console.error('usage: node scripts/render-app.mjs <slug> [--lang=ar,en] [--formats=4x5,9x16,16x9] [--no-video] [--no-posters]')
  process.exit(1)
}
const opt = Object.fromEntries(rest.map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true] }))
const langs = (opt.lang || 'ar,en').split(',')
const formats = (opt.formats || '4x5,9x16,16x9').split(',')
const dir = join('public', 'apps', slug)
const out = join('out', 'apps', slug)
mkdirSync(out, { recursive: true })

const remotion = (args) => execFileSync('npx', ['remotion', ...args], { stdio: 'inherit' })

// Every language's text is checked for clarity before anything is rendered.
for (const lang of langs) {
  const file = join(dir, `props-${lang}.json`)
  if (existsSync(file)) reviewAppCopy(JSON.parse(readFileSync(file, 'utf8')), dir, lang)
}

for (const lang of langs) {
  const propsFile = join(dir, `props-${lang}.json`)
  if (!existsSync(propsFile)) {
    console.warn(`skip ${lang}: ${propsFile} not found`)
    continue
  }
  const props = JSON.parse(readFileSync(propsFile, 'utf8'))
  if (!opt['no-video']) {
    for (const f of formats) {
      remotion(['render', 'src/index.js', `AppAd-${f}`, join(out, `${slug}-ad-${lang}-${f}.mp4`), `--props=${propsFile}`])
    }
  }
  if (!opt['no-posters']) {
    for (const f of formats.filter((x) => x !== '16x9')) {
      for (let poster = 0; poster <= props.features.length; poster++) {
        const file = join(out, `${slug}-poster-${poster}-${lang}-${f}.png`)
        remotion(['still', 'src/index.js', `AppPoster-${f}`, file, `--props=${JSON.stringify({ ...props, poster })}`, `--scale=${process.env.SCALE || 1}`])
      }
    }
  }
}
console.log(`done: ${out}`)
