// Generates the voiceover, music and sound effects into public/audio with ElevenLabs.
// Usage: npm run audio -- [--only=vo,music,sfx] [--lang=en,ar] [--force]
import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js'
import { existsSync, mkdirSync, createWriteStream } from 'node:fs'
import { dirname, join } from 'node:path'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { assertTashkeel } from './lib/tashkeel.mjs'
import { copy, LANGUAGES, MUSIC_FILE, MUSIC_PROMPT, SCENE_KEYS, SFX, voiceoverFile } from '../src/copy.mjs'

const VOICE_ID = process.env.VOICE_ID || 'JBFqnCBsd6RMkjVDRZzb'
const MUSIC_LENGTH_MS = 30000

const args = Object.fromEntries(
  process.argv.slice(2).map((arg) => {
    const [key, value] = arg.replace(/^--/, '').split('=')
    return [key, value ?? true]
  }),
)
const only = args.only ? args.only.split(',') : ['vo', 'music', 'sfx']
const languages = args.lang ? args.lang.split(',') : LANGUAGES

const client = new ElevenLabsClient()

const save = async (relativePath, request) => {
  const file = join('public', relativePath)
  if (existsSync(file) && !args.force) {
    console.log(`skip  ${file} (exists, pass --force to regenerate)`)
    return
  }
  mkdirSync(dirname(file), { recursive: true })
  const audio = await request()
  await pipeline(Readable.fromWeb(audio), createWriteStream(file))
  console.log(`saved ${file}`)
}

if (only.includes('vo')) {
  for (const lang of languages) {
    const lines = SCENE_KEYS.map((key) => copy[lang][key].voiceover)
    for (const [i, key] of SCENE_KEYS.entries()) {
      await save(voiceoverFile(lang, key), () => {
        // Checked only when a line is actually (re)generated, so existing audio still skips.
        if (lang === 'ar') assertTashkeel(lines[i], `src/copy.mjs ${key}`)
        return client.textToSpeech.convert(VOICE_ID, {
          text: lines[i],
          modelId: 'eleven_v4',
          languageCode: lang,
          previousText: lines[i - 1],
          nextText: lines[i + 1],
          voiceSettings: { stability: 0.5, similarityBoost: 0.75 },
        })
      })
    }
  }
}

if (only.includes('music')) {
  await save(MUSIC_FILE, () =>
    client.music.compose({
      prompt: MUSIC_PROMPT,
      musicLengthMs: MUSIC_LENGTH_MS,
      modelId: 'music_v2_5',
      forceInstrumental: true,
    }),
  )
}

if (only.includes('sfx')) {
  for (const { file, prompt, seconds } of Object.values(SFX)) {
    await save(file, () =>
      client.textToSoundEffects.convert({
        text: prompt,
        modelId: 'eleven_text_to_sound_v3',
        durationSeconds: seconds,
        promptInfluence: 0.7,
      }),
    )
  }
}
