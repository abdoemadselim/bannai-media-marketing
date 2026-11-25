// Generates the sound effects for the SEO Studio ad and the dark film into public/audio/sfx with ElevenLabs (no voiceover, no music).
// Usage: npm run audio:seo -- [--force]
import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js'
import { createWriteStream, existsSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { FILM_SFX } from '../src/film/copy.mjs'

const force = process.argv.includes('--force')
const client = new ElevenLabsClient()

for (const { file, prompt, seconds } of Object.values(FILM_SFX)) {
  const out = join('public', file)
  if (existsSync(out) && !force) {
    console.log(`skip  ${out} (exists, pass --force to regenerate)`)
    continue
  }
  mkdirSync(dirname(out), { recursive: true })
  const audio = await client.textToSoundEffects.convert({
    text: prompt,
    modelId: 'eleven_text_to_sound_v3',
    durationSeconds: seconds,
    promptInfluence: 0.7,
  })
  await pipeline(Readable.fromWeb(audio), createWriteStream(out))
  console.log(`saved ${out}`)
}
