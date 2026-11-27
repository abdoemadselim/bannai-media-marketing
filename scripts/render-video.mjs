// Renders an app's marketplace videos from its listing files, in every creative direction
// (directions.json: its own copy angle and look), for the answers in public/apps/<slug>/video.json
// (the questions and their defaults are in video-questions.json).
//   npm run video -- <slug> [--format=reel|full|both] [--lang=ar,en] [--voice=true|false]
//                           [--directions=all|main|<id>,<id>] [--redraft]
// Flags given are saved to video.json; anything not answered takes its default. `main` writes
// out/apps/<slug>/<slug>-<format>-<lang>.mp4 as before; other directions write the same names under
// out/apps/<slug>/directions/<id>/.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { reviewListingCopy } from './lib/review-script.mjs'
import { voiceFiles } from './lib/video-voice.mjs'
import { requireBrief } from './lib/brief.mjs'
import { directionDir, directionOut, ensureDirection, pickDirections } from './lib/directions.mjs'

const args = process.argv.slice(2)
const slug = args.find((a) => !a.startsWith('--'))
const rest = args.filter((a) => a !== slug)
if (!slug) {
  console.error('usage: npm run video -- <slug> [--format=reel|full|both] [--lang=ar,en] [--voice=true|false] [--directions=all|main|<id>,<id>] [--redraft]')
  process.exit(1)
}
const opt = Object.fromEntries(rest.map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true] }))
const dir = join('public', 'apps', slug)
// The intention and solution behind the app come first (.claude/skills/app-brief/SKILL.md).
const brief = requireBrief(slug)
const questions = JSON.parse(readFileSync('video-questions.json', 'utf8'))
const answersFile = join(dir, 'video.json')
const answers = existsSync(answersFile) ? JSON.parse(readFileSync(answersFile, 'utf8')) : {}
if (opt.format) answers.format = opt.format === 'both' ? 'both' : String(opt.format).split(',')
if (opt.lang) answers.languages = String(opt.lang).split(',')
if (opt.voice !== undefined) answers.voice = opt.voice !== 'false'
// Nobody is asked here: what the request, the flags or video.json don't say takes the question's default.
const unanswered = questions.filter((q) => answers[q.id] === undefined)
for (const q of unanswered) answers[q.id] = q.default
if (unanswered.length) console.log(`using defaults for ${unanswered.map((q) => `${q.id}=${JSON.stringify(q.default)}`).join(', ')}`)
writeFileSync(answersFile, JSON.stringify(answers) + '\n')
const formats = answers.format === 'both' ? ['reel', 'full'] : [answers.format].flat()

const failed = []
for (const direction of pickDirections(opt.directions)) {
  try {
    await renderDirection(direction)
  } catch (error) {
    // One direction failing never stops the others: it's reported at the end.
    console.error(`direction "${direction.id}" failed: ${error.message}`)
    failed.push(direction.id)
  }
}
if (failed.length) {
  console.error(`failed direction(s): ${failed.join(', ')}`)
  process.exit(1)
}

async function renderDirection(direction) {
  const from = directionDir(slug, direction)
  const out = directionOut(slug, direction)
  mkdirSync(out, { recursive: true })
  console.log(`\n=== videos, direction "${direction.id}" (${direction.name}) → ${out}`)
  ensureDirection({ slug, direction, file: 'listing', langs: answers.languages, brief, force: Boolean(opt.redraft) })
  const readListing = (lang) => JSON.parse(readFileSync(join(from, `listing-${lang}.json`), 'utf8'))
  // Every language's on-screen text is checked for clarity before anything is spent or rendered.
  for (const lang of answers.languages) reviewListingCopy(from, lang)

  for (const format of formats) {
    for (const lang of answers.languages) {
      const voice = answers.voice ? await voiceFiles({ slug, dir: from, lang, listing: readListing(lang), format }) : null
      const propsFile = join(out, `props-${format}-${lang}.json`)
      // Read again: the voiceover review may have rewritten lines in the listing file.
      writeFileSync(propsFile, JSON.stringify({ ...readListing(lang), format, voice }))
      // A silent cut gets its own name, so it doesn't replace the narrated one.
      const target = join(out, `${slug}-${format}-${lang}${answers.voice ? '' : '-silent'}.mp4`)
      execFileSync('npx', ['remotion', 'render', 'src/index.js', `Listing-${format}`, target, `--props=${propsFile}`], { stdio: 'inherit' })
      console.log(target)
    }
  }
}
