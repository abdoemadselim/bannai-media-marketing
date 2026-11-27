// Renders an app's story video (a problem, then the app, told with illustrated characters)
// from `story` in its listing files, with voice.
//   npm run story -- <slug> --draft [--lang=...]   (three story takes from the listing, no voice)
//   npm run story -- <slug> [--lang=ar,en]
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { createWriteStream, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js'
import { addTashkeel, stripTashkeel } from './lib/add-tashkeel.mjs'
import { drawnPieces, pieceStrings } from './lib/pieces.mjs'
import { draftStory } from './lib/draft-story.mjs'
import { requireBrief } from './lib/brief.mjs'
import { review } from './lib/review-script.mjs'

const [slug, ...flags] = process.argv.slice(2)
if (!slug) {
  console.error('usage: npm run story -- <slug> [--lang=ar,en]')
  process.exit(1)
}
const langs = (flags.find((f) => f.startsWith('--lang='))?.slice(7) || 'ar,en').split(',')
if (!process.env.ELEVENLABS_API_KEY) {
  console.error('Voice needs ELEVENLABS_API_KEY in .env.local.')
  process.exit(1)
}
const VOICE_ID = process.env.VOICE_ID || 'JBFqnCBsd6RMkjVDRZzb'
const dir = join('public', 'apps', slug)
const out = join('out', 'apps', slug)
mkdirSync(out, { recursive: true })
const read = (lang) => JSON.parse(readFileSync(join(dir, `listing-${lang}.json`), 'utf8'))
const strings = (v) => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(strings) : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : [])

// --draft: write three different story takes from the app's own listing, put the first in the listing
// file, and stop, so the person can pick one before any voice is made. Costs no voice credits.
if (flags.includes('--draft')) {
  const closings = null
  // The app brief (brief.md, or an older problem.md): .claude/skills/app-brief/SKILL.md.
  const problem = requireBrief(slug)
  for (const lang of langs) {
    const file = join(dir, `listing-${lang}.json`)
    const listing = JSON.parse(readFileSync(file, 'utf8'))
    if (listing.story && !flags.includes('--force')) {
      console.error(`${file} already has a story. Add --force to replace it with new drafts.`)
      process.exit(1)
    }
    const drafts = draftStory({ listing, lang, problem, closing: closings?.[lang] ?? listing.appName })
    writeFileSync(join(dir, `story-drafts-${lang}.json`), JSON.stringify(drafts, null, 2))
    writeFileSync(file, JSON.stringify({ ...listing, story: { chips: drafts[0].chips, vo: drafts[0].vo } }, null, 2) + '\n')
    drafts.forEach((d, i) => console.log(`${lang} take ${i + 1} (${d.tone}):\n  ${d.chips.join('\n  ')}\n  ${d.vo[0]}`))
  }
  console.log('Saved take 1 into the listing files and all takes in story-drafts-<lang>.json. Pick one, then run again without --draft.')
  process.exit(0)
}
// Everything is reviewed for clarity before credits are spent. Each spoken line is judged
// against what is on screen while it plays: the chips, then each slide's text, then the end card.
// Flagged text is rewritten in the listing file by a fixer agent and reviewed again; nothing stops for a person.
for (const lang of langs) {
  const source = [join(dir, `listing-${lang}.json`)]
  review('copy', () => { const l = read(lang); return [{ app: l.appName, chips: l.story.chips }] }, join(dir, `review-story-copy-${lang}.json`), source)
  const voItems = () => {
    const l = read(lang)
    const onScreen = [l.story.chips, ...[0, 1, 2].map((i) => [l.slides[i].headline, l.slides[i].subhead, l.slides[i].benefits, drawnPieces(l.slides[i]) ? pieceStrings(l.slides[i].pieces) : (l.slides[i].crops || []).map((c) => c.label)]), l.end.headline]
    return l.story.vo.map((line, i) => ({ line: stripTashkeel(line), onScreen: strings([l.appName, onScreen[i]]) }))
  }
  review('voiceover', voItems, join(dir, `review-story-voiceover-${lang}.json`), source)
}

for (const lang of langs) {
  const listing = read(lang)
  const lines = lang === 'ar' ? addTashkeel(listing.story.vo, join(dir, 'vo-script-ar-story.json')) : listing.story.vo
  const files = lines.map((line) => `apps/${slug}/vo-${lang}-${createHash('sha1').update(`${VOICE_ID}${line}`).digest('hex').slice(0, 10)}.mp3`)
  let client
  for (const [i, line] of lines.entries()) {
    const file = join('public', files[i])
    if (existsSync(file)) continue
    client ??= new ElevenLabsClient()
    const audio = await client.textToSpeech.convert(VOICE_ID, {
      text: line, modelId: 'eleven_v4', languageCode: lang, previousText: lines[i - 1], nextText: lines[i + 1],
      voiceSettings: { stability: 0.5, similarityBoost: 0.75 },
    })
    await pipeline(Readable.fromWeb(audio), createWriteStream(file))
    console.log(`saved ${file}`)
  }
  const propsFile = join(out, `props-story-${lang}.json`)
  writeFileSync(propsFile, JSON.stringify({ ...listing, voice: files }))
  const target = join(out, `${slug}-story-${lang}.mp4`)
  execFileSync('npx', ['remotion', 'render', 'src/index.js', 'Story-full', target, `--props=${propsFile}`], { stdio: 'inherit' })
  console.log(target)
}
