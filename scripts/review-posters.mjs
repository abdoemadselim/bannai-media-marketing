// Sends an app's finished posters to a second agent for a visual review, without rendering.
//   node scripts/review-posters.mjs <slug> [--lang=ar,en]
// render-app.mjs runs the same review after it renders posters, and feeds it to a fixer agent.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { reviewImages } from './lib/review-images.mjs'

const [slug, ...rest] = process.argv.slice(2)
if (!slug) {
  console.error('usage: node scripts/review-posters.mjs <slug> [--lang=ar,en]')
  process.exit(1)
}
const opt = Object.fromEntries(rest.map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true] }))
const dir = join('public', 'apps', slug)
const out = join('out', 'apps', slug)
let clear = true
for (const lang of (opt.lang || 'ar,en').split(',')) {
  const files = existsSync(out) ? readdirSync(out).filter((f) => f.startsWith(`${slug}-poster-`) && f.includes(`-${lang}-`) && f.endsWith('.png')).sort().map((f) => join(out, f)) : []
  if (!files.length) {
    console.warn(`no ${lang} posters in ${out}`)
    continue
  }
  const propsFile = join(dir, `props-${lang}.json`)
  const props = existsSync(propsFile) ? JSON.parse(readFileSync(propsFile, 'utf8')) : { appName: slug, features: [] }
  const flagged = reviewImages(
    files,
    join(dir, `review-posters-${lang}.json`),
    `The posters are in ${lang === 'ar' ? 'Arabic (right to left)' : 'English'} for the app "${props.appName}". Poster 0 is the overview; posters 1-${props.features.length} show one feature each. File names end in -4x5 (feed) or -9x16 (story).`,
  )
  if (flagged.length) clear = false
}
if (!clear) console.warn(`To fix them automatically, render again: node scripts/render-app.mjs ${slug} --no-video`)
