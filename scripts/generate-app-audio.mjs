// Voiceover for one standalone app's ad, with ElevenLabs (sends the ad's
// voiceover lines to ElevenLabs). One file per scene: hook, each feature, end card.
//   npm run audio:app -- <slug> [--lang=ar,en] [--force]
// Reads public/apps/<slug>/props-<lang>.json; writes vo-<lang>-<i>.mp3 next to it.
// The ad only uses them when the props have "voiceover": true.
import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js'
import { createWriteStream, existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { review } from './lib/review-script.mjs'
import { assertTashkeel } from './lib/tashkeel.mjs'

const [slug, ...rest] = process.argv.slice(2)
if (!slug) {
  console.error('usage: npm run audio:app -- <slug> [--lang=ar,en] [--force]')
  process.exit(1)
}
const force = rest.includes('--force')
const langs = (rest.find((a) => a.startsWith('--lang='))?.split('=')[1] || 'ar,en').split(',')
const VOICE_ID = process.env.VOICE_ID || 'JBFqnCBsd6RMkjVDRZzb'
const client = new ElevenLabsClient()
const dir = join('public', 'apps', slug)

for (const lang of langs) {
  const propsFile = join(dir, `props-${lang}.json`)
  if (!existsSync(propsFile)) continue
  const read = () => JSON.parse(readFileSync(propsFile, 'utf8'))
  // Check clarity (a fixer agent rewrites flagged lines in the props file), then every line, before
  // spending any credits; one bare line stops the run.
  review('voiceover', () => { const p = read(); return [p.hook, ...p.features, p.endCard].filter((s) => s.voiceover).map((s) => ({ line: s.voiceover, onScreen: s.headline })) }, join(dir, `review-app-voiceover-${lang}.json`), [propsFile])
  const props = read()
  const lines = [props.hook.voiceover, ...props.features.map((f) => f.voiceover), props.endCard.voiceover]
  if (lang === 'ar') lines.forEach((text, i) => text && assertTashkeel(text, `${propsFile} scene ${i}`))
  for (const [i, text] of lines.entries()) {
    const file = join(dir, `vo-${lang}-${i}.mp3`)
    if (!text) continue
    if (existsSync(file) && !force) {
      console.log(`skip  ${file}`)
      continue
    }
    const audio = await client.textToSpeech.convert(VOICE_ID, {
      text,
      modelId: 'eleven_v4',
      languageCode: lang,
      previousText: lines[i - 1],
      nextText: lines[i + 1],
      voiceSettings: { stability: 0.5, similarityBoost: 0.75 },
    })
    await pipeline(Readable.fromWeb(audio), createWriteStream(file))
    console.log(`saved ${file}`)
  }
}
