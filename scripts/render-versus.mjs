// Renders a comparison story video (Versus-full: two made-up store owners side by side, one without
// BannAi and one with it) from `scenes` and `end` in public/apps/<slug>/listing-<lang>.json, with one
// narrator (`voiceId`).
//   npm run versus -- <slug> [--lang=ar] [--no-voice]
// --no-voice skips the voice (no credits): every scene gets a fixed length, for checking the layout.
import { execFileSync, spawnSync } from 'node:child_process'
import { remotion } from './lib/remotion.mjs'
import { createHash } from 'node:crypto'
import { createWriteStream, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js'
import { addTashkeel, stripTashkeel } from './lib/add-tashkeel.mjs'
import { requireBrief } from './lib/brief.mjs'
import { review } from './lib/review-script.mjs'

const [slug, ...flags] = process.argv.slice(2)
if (!slug) {
  console.error('usage: npm run versus -- <slug> [--lang=ar] [--no-voice]')
  process.exit(1)
}
const langs = (flags.find((f) => f.startsWith('--lang='))?.slice(7) || 'ar').split(',')
const voiced = !flags.includes('--no-voice')
if (voiced && !process.env.ELEVENLABS_API_KEY) {
  console.error('Voice needs ELEVENLABS_API_KEY in .env.local (or add --no-voice).')
  process.exit(1)
}
requireBrief(slug)
const dir = join('public', 'apps', slug)
const out = join('out', 'apps', slug)
mkdirSync(out, { recursive: true })
const strings = (v) => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(strings) : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : [])
// A card's readable text (its type and layout fields aside).
const cardText = (card) => (card ? strings(Object.fromEntries(Object.entries(card).filter(([k]) => !['type', 'picked', 'rows'].includes(k) || Array.isArray(card[k])))) : [])
const sceneText = (s) => [...(s.title || s.headline || []), s.caption, s.mahmoud?.caption, s.faris?.caption, ...(s.steps || []).map((step) => step.title)].filter(Boolean)

for (const lang of langs) {
  const file = join(dir, `listing-${lang}.json`)
  const read = () => JSON.parse(readFileSync(file, 'utf8'))
  // Clarity first, before any credits: the on-screen text of every scene, then every spoken line
  // against what's on screen while it plays. A fixer agent rewrites what's flagged in the listing file.
  review(
    'copy',
    () => {
      const l = read()
      return [...l.scenes.map((s) => ({ app: l.appName, headline: sceneText(s), cards: cardText(s.card) })), { app: l.appName, headline: l.end.headline }]
    },
    join(dir, `review-copy-${lang}.json`),
    [file],
  )
  const voItems = () => {
    const l = read()
    const names = Object.values(l.names || {})
    return [
      ...l.scenes.map((s) => ({ line: stripTashkeel(s.voiceover), onScreen: [...names, ...sceneText(s), ...cardText(s.card)] })),
      { line: stripTashkeel(l.end.voiceover), onScreen: [l.appName, ...l.end.headline] },
    ]
  }
  if (voiced) review('voiceover', voItems, join(dir, `review-voiceover-${lang}-versus.json`), [file])

  const listing = read()
  let files = []
  if (voiced) {
    const script = [...listing.scenes.map((s) => s.voiceover), listing.end.voiceover]
    const lines = lang === 'ar' ? addTashkeel(script, join(dir, 'vo-script-ar-versus.json')) : script
    const voiceId = listing.voiceId || process.env.VOICE_ID || 'JBFqnCBsd6RMkjVDRZzb'
    const settings = { stability: 0.5, similarityBoost: 0.75, ...listing.voiceSettings }
    files = lines.map((line) => `apps/${slug}/vo-${lang}-${createHash('sha1').update(`${voiceId}${JSON.stringify(settings)}${line}`).digest('hex').slice(0, 10)}.mp3`)
    let client
    for (const [i, line] of lines.entries()) {
      const target = join('public', files[i])
      if (existsSync(target)) continue
      client ??= new ElevenLabsClient()
      const audio = await client.textToSpeech.convert(voiceId, {
        text: line, modelId: 'eleven_v4', languageCode: lang, previousText: lines[i - 1], nextText: lines[i + 1], voiceSettings: settings,
      })
      await pipeline(Readable.fromWeb(audio), createWriteStream(target))
      console.log(`saved ${target}`)
    }
  }
  // Every line is trimmed of the silence ElevenLabs leaves at its start and end (else the narrator
  // stops for over a second between scenes), and `voiceTempo` (e.g. 1.12) plays it that much faster,
  // pitch kept: a copy `<file>-t<tempo>.mp3` (free, no new voice). 1.15 was too fast on the BannAi video.
  const tempo = listing.voiceTempo || 1
  const ffmpeg = (args) => execFileSync('npx', ['remotion', 'ffmpeg', '-hide_banner', ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
  files = files.map((f) => {
    const trimmed = f.replace(/\.mp3$/, `-t${tempo}.mp3`)
    if (existsSync(join('public', trimmed))) return trimmed
    const faster = join(out, 'tempo.wav')
    ffmpeg(['-y', '-v', 'error', '-i', join('public', f), ...(tempo !== 1 ? ['-filter:a', `atempo=${tempo}`] : []), faster])
    // Where the sound starts and ends (silencedetect prints to stderr).
    const run = spawnSync('npx', ['remotion', 'ffmpeg', '-hide_banner', '-i', faster, '-af', 'silencedetect=n=-45dB:d=0.1', '-f', 'null', '-'], { encoding: 'utf8' })
    const log = `${run.stdout}${run.stderr}`
    const [, h, m, sec] = log.match(/Duration: (\d+):(\d+):([\d.]+)/)
    const length = +h * 3600 + +m * 60 + +sec
    const starts = [...log.matchAll(/silence_start: ([\d.]+)/g)].map((x) => +x[1])
    const ends = [...log.matchAll(/silence_end: ([\d.]+)/g)].map((x) => +x[1])
    const from = starts[0] !== undefined && starts[0] < 0.05 ? Math.max(0, ends[0] - 0.05) : 0
    const lastStart = starts.at(-1)
    const to = lastStart !== undefined && (ends.length < starts.length || ends.at(-1) > length - 0.05) && lastStart > from ? lastStart + 0.08 : length
    ffmpeg(['-y', '-v', 'error', '-i', faster, '-ss', from.toFixed(3), '-to', to.toFixed(3), '-b:a', '192k', join('public', trimmed)])
    return trimmed
  })
  const propsFile = join(out, `props-versus-${lang}.json`)
  writeFileSync(propsFile, JSON.stringify({ ...listing, voice: files }))
  const target = join(out, `${slug}-versus-${lang}${voiced ? '' : '-silent'}.mp4`)
  remotion(['render', 'src/index.js', 'Versus-full', target, `--props=${propsFile}`])
}
