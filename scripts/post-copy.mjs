// Writes the Instagram post copy next to every poster, for every creative direction.
//   node scripts/post-copy.mjs <slug> [--lang=ar,en]
// Reads public/apps/<slug>/posts-<lang>.json (a body per poster number, the link line, hashtags) and
// each direction's props (directions.json order): every post opens with that direction's headline for
// the poster (the hook for poster 0, the feature's headline for 1..n), then the body, the link line and
// the hashtags. Writes <slug>-poster-<n>-<lang>.txt beside the posters and one posts-<lang>.md per
// direction (out/apps/<slug>/ for main, out/apps/<slug>/directions/<id>/ for the others).
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { DIRECTIONS, directionDir, directionOut } from './lib/directions.mjs'

const [slug, ...rest] = process.argv.slice(2)
if (!slug) {
  console.error('usage: node scripts/post-copy.mjs <slug> [--lang=ar,en]')
  process.exit(1)
}
const opt = Object.fromEntries(rest.map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true] }))
const langs = (opt.lang || 'ar,en').split(',')
// Instagram's caption limit: 2,200 characters and 30 hashtags.
const MAX_CHARS = 2200
const MAX_TAGS = 30

let written = 0
for (const lang of langs) {
  const file = join('public', 'apps', slug, `posts-${lang}.json`)
  if (!existsSync(file)) { console.warn(`skip ${lang}: ${file} not found`); continue }
  const copy = JSON.parse(readFileSync(file, 'utf8'))
  if ((copy.hashtags || []).length > MAX_TAGS) throw new Error(`${file}: more than ${MAX_TAGS} hashtags`)
  for (const direction of DIRECTIONS) {
    const propsFile = join(directionDir(slug, direction), `props-${lang}.json`)
    if (!existsSync(propsFile)) continue
    const props = JSON.parse(readFileSync(propsFile, 'utf8'))
    const out = directionOut(slug, direction)
    const md = [`# ${props.appName}: ${direction.name} (${lang})`, '']
    for (let n = 0; n <= props.features.length; n++) {
      const post = copy.posts.find((p) => p.poster === n)
      if (!post) throw new Error(`${file}: no post for poster ${n}`)
      const head = (n === 0 ? props.hook : props.features[n - 1]).headline.join(' ')
      const text = [head, '', ...post.body, '', copy.link, '', (copy.hashtags || []).join(' ')].join('\n').replace(/\n{3,}/g, '\n\n').trim()
      if (text.length > MAX_CHARS) throw new Error(`${direction.id} poster ${n}: post copy is over ${MAX_CHARS} characters`)
      writeFileSync(join(out, `${slug}-poster-${n}-${lang}.txt`), `${text}\n`)
      md.push(`## Poster ${n}`, '', `Files: \`${slug}-poster-${n}-${lang}-4x5.png\` (feed), \`${slug}-poster-${n}-${lang}-9x16.png\` (story)`, '', text, '')
      written++
    }
    writeFileSync(join(out, `posts-${lang}.md`), md.join('\n'))
    console.log(join(out, `posts-${lang}.md`))
  }
}
if (!written) process.exit(1)
