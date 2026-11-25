// Renders an app's marketplace video from its listing files, as answered in
// public/apps/<slug>/video.json (the questions are in video-questions.json).
//   npm run video -- <slug>
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { voiceFiles } from './lib/video-voice.mjs'

const [slug] = process.argv.slice(2)
if (!slug) {
  console.error('usage: npm run video -- <slug>')
  process.exit(1)
}
const dir = join('public', 'apps', slug)
const questions = JSON.parse(readFileSync('video-questions.json', 'utf8'))
const answersFile = join(dir, 'video.json')
const answers = existsSync(answersFile) ? JSON.parse(readFileSync(answersFile, 'utf8')) : {}
const unanswered = questions.filter((q) => answers[q.id] === undefined)
if (unanswered.length) {
  console.error(`Answer these first, then write them to ${answersFile}:`)
  for (const q of unanswered) console.error(`- ${q.id}: ${q.question} ${q.options.map((o) => JSON.stringify(o.value)).join(' | ')}`)
  process.exit(1)
}

const out = join('out', 'apps', slug)
mkdirSync(out, { recursive: true })
for (const lang of answers.languages) {
  const listing = JSON.parse(readFileSync(join(dir, `listing-${lang}.json`), 'utf8'))
  const voice = answers.voice ? await voiceFiles({ slug, lang, listing, format: answers.format }) : null
  const propsFile = join(out, `props-${answers.format}-${lang}.json`)
  writeFileSync(propsFile, JSON.stringify({ ...listing, format: answers.format, voice }))
  const target = join(out, `${slug}-${answers.format}-${lang}.mp4`)
  execFileSync('npx', ['remotion', 'render', 'src/index.js', `Listing-${answers.format}`, target, `--props=${propsFile}`], { stdio: 'inherit' })
  console.log(target)
}
