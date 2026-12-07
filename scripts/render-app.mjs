// Renders one standalone app's ads and posters from its props files.
//   node scripts/render-app.mjs <slug> [--lang=ar,en] [--formats=4x5,9x16,16x9] [--no-video] [--no-posters]
//                                [--rounds=3] [--no-fix] [--no-image-review] [--directions=all|main|problem,bold] [--redraft]
// Every creative direction in directions.json (default all) gets its own posters: its own copy angle
// (drafted once from the main props, scripts/lib/directions.mjs) and its own look. `main` writes to
// out/apps/<slug>/ as before; the others to out/apps/<slug>/directions/<id>/, with the same file names.
// Ad videos are rendered for the main direction only.
// Finished posters go to a second agent that looks at each one (scripts/lib/review-images.mjs); its
// feedback goes to a fixer agent (scripts/lib/fix-posters.mjs) and the posters are rendered and
// reviewed again, up to --rounds times. Videos are rendered after, from the fixed props.
// Reads public/apps/<slug>/props-<lang>.json (written by the salla-standalone
// skill, screenshots next to it) and writes out/apps/<slug>/.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { reviewAppCopy } from './lib/review-script.mjs'
import { reviewImages } from './lib/review-images.mjs'
import { fixPosters } from './lib/fix-posters.mjs'
import { requireBrief } from './lib/brief.mjs'
import { remotion } from './lib/remotion.mjs'
import { directionDir, directionOut, ensureDirection, pickDirections } from './lib/directions.mjs'

const args = process.argv.slice(2)
const slug = args.find((a) => !a.startsWith('--'))
const rest = args.filter((a) => a !== slug)
if (!slug) {
  console.error('usage: node scripts/render-app.mjs <slug> [--lang=ar,en] [--formats=4x5,9x16,16x9] [--no-video] [--no-posters] [--rounds=3] [--no-fix] [--no-image-review] [--directions=all|main|<id>,<id>] [--redraft]')
  process.exit(1)
}
const opt = Object.fromEntries(rest.map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true] }))
const langs = (opt.lang || 'ar,en').split(',')
const formats = (opt.formats || '4x5,9x16,16x9').split(',')
// The intention and solution behind the app come first (.claude/skills/app-brief/SKILL.md).
const brief = requireBrief(slug)

const failed = []
for (const direction of pickDirections(opt.directions)) {
  try {
    renderDirection(direction)
  } catch (error) {
    // One direction failing never stops the others: it's reported at the end.
    console.error(`direction "${direction.id}" failed: ${error.message}`)
    failed.push(direction.id)
  }
}
// The gallery page of every poster, for Claude to publish as one artifact (scripts/poster-gallery.mjs).
if (!opt['no-posters']) execFileSync('node', ['scripts/poster-gallery.mjs', slug], { stdio: 'inherit' })
// The post copy beside every poster (scripts/post-copy.mjs), when the app has a posts-<lang>.json.
const postLangs = langs.filter((lang) => existsSync(join('public', 'apps', slug, `posts-${lang}.json`)))
if (!opt['no-posters'] && postLangs.length) execFileSync('node', ['scripts/post-copy.mjs', slug, `--lang=${postLangs.join(',')}`], { stdio: 'inherit' })
if (failed.length) {
  console.error(`failed direction(s): ${failed.join(', ')}`)
  process.exit(1)
}

function renderDirection(direction) {
  const dir = directionDir(slug, direction)
  const out = directionOut(slug, direction)
  mkdirSync(out, { recursive: true })
  console.log(`\n=== posters, direction "${direction.id}" (${direction.name}) → ${out}`)
  ensureDirection({ slug, direction, file: 'props', langs, brief, force: Boolean(opt.redraft) })
  const propsFile = (lang) => join(dir, `props-${lang}.json`)
  const readProps = (lang) => JSON.parse(readFileSync(propsFile(lang), 'utf8'))
  const present = langs.filter((lang) => existsSync(propsFile(lang)) || console.warn(`skip ${lang}: ${propsFile(lang)} not found`))

  // Every language's text is checked for clarity before anything is rendered, and again after a
  // poster fix (flagged text is rewritten by a fixer agent; nothing stops for a person).
  const reviewCopy = () => present.forEach((lang) => reviewAppCopy(dir, lang))

  function renderPosters(lang) {
    // Every poster of every app and direction has the same frame: the app-name pill (logo + name) at
    // the top and the website at the bottom. They come from the main props, so a direction can't drop them.
    const main = JSON.parse(readFileSync(join('public/apps', slug, `props-${lang}.json`), 'utf8'))
    const props = { ...readProps(lang), appName: main.appName, logo: main.logo, domain: main.domain || 'bannai.tech' }
    if (!props.appName || !props.logo) throw new Error(`public/apps/${slug}/props-${lang}.json needs appName and logo: every poster shows them in the pill at the top`)
    const files = []
    for (const f of formats.filter((x) => x !== '16x9')) {
      for (let poster = 0; poster <= props.features.length; poster++) {
        const file = join(out, `${slug}-poster-${poster}-${lang}-${f}.png`)
        remotion(['still', 'src/index.js', `AppPoster-${f}`, file, `--props=${JSON.stringify({ ...props, poster })}`, `--scale=${process.env.SCALE || 1}`])
        files.push(file)
      }
    }
    return files
  }

  const reviewContext = (lang) => {
    const props = readProps(lang)
    const refs = [props.hero ?? props.features[0], ...props.features].map((f, i) => (f?.reference?.length ? `poster ${i}: ${f.reference.map((r) => resolve('public', r)).join(', ')}` : null)).filter(Boolean)
    return `The posters are in ${lang === 'ar' ? 'Arabic (right to left)' : 'English'} for the app "${props.appName}". This is the "${direction.name}" creative direction (its own copy and colors). Poster 0 is the overview; posters 1-${props.features.length} show one feature each. File names end in -4x5 (feed) or -9x16 (story).${refs.length ? `\nThe real app screens each poster's cards copy (open them with Read and compare):\n${refs.join('\n')}` : ''}`
  }

  reviewCopy()

  // Posters: render, a second agent reviews every one, a fixer agent applies its feedback, and round
  // again, up to --rounds times. Nothing stops for a person: what's still flagged after the last round
  // is logged (review-posters-<lang>.json) and the run goes on. Fixes are logged in fixes.json.
  if (!opt['no-posters']) {
    const rounds = Number(opt.rounds || process.env.POSTER_ROUNDS || 3)
    for (let round = 1; ; round++) {
      if (round > 1) reviewCopy()
      const flagged = []
      try {
        for (const lang of present) {
          const files = renderPosters(lang)
          if (!opt['no-image-review']) flagged.push(...reviewImages(files, join(dir, `review-posters-${lang}.json`), reviewContext(lang)))
        }
      } catch (error) {
        // A fix that breaks the render goes back to the fixer with the error, as one more round.
        if (round === 1 || round > rounds) throw error
        flagged.push({ file: 'render', problems: [{ where: 'the poster render', issue: `The render failed after the last fix: ${String(error.message).slice(-1500)}`, suggestion: 'Fix the error so every poster renders.' }] })
      }
      if (!flagged.length) break
      if (round > rounds || opt['no-fix']) {
        console.warn(`${flagged.length} poster(s) still flagged after ${round - 1} fix round(s), kept as is: see review-posters-<lang>.json and fixes.json in ${dir}`)
        break
      }
      fixPosters(flagged, { slug, dir, langs: present })
    }
  }

  if (!opt['no-video'] && direction.id === 'main') {
    for (const lang of present) {
      for (const f of formats) remotion(['render', 'src/index.js', `AppAd-${f}`, join(out, `${slug}-ad-${lang}-${f}.mp4`), `--props=${propsFile(lang)}`])
    }
  }
  console.log(`done: ${out}`)
}
