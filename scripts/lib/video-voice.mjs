// Voiceover for a listing video, with ElevenLabs. One file per scene, named by
// a hash of its line, so only new or changed lines are generated.
import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js'
import { createHash } from 'node:crypto'
import { createWriteStream, existsSync } from 'node:fs'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { sceneSlides } from '../../src/listing/scenes.mjs'
import { addTashkeel, stripTashkeel } from './add-tashkeel.mjs'
import { review } from './review-script.mjs'

const VOICE_ID = process.env.VOICE_ID || 'JBFqnCBsd6RMkjVDRZzb'

/** The public/ paths of the scenes' voice files, in scene order (end card last). */
export async function voiceFiles({ slug, lang, listing, format }) {
  const slides = [...sceneSlides(listing, format), { ...listing.end, voiceover: listing.end?.voiceover, reelVoiceover: listing.end?.voiceover }]
  const script = slides.map((slide) => (format === 'reel' ? slide.reelVoiceover : slide.voiceover))
  const missing = script.map((line, i) => (line ? null : i + 1)).filter(Boolean)
  if (missing.length) throw new Error(`listing-${lang}.json has no voiceover line for scene(s) ${missing.join(', ')}`)
  // Clarity first, then Arabic is vocalized: both before any credits are spent.
  const scenes = slides.map((slide, i) => ({
    line: stripTashkeel(script[i]),
    onScreen: [listing.appName, ...(slide.headline || []), slide.subhead, ...(format === 'reel' ? [] : slide.benefits || []), slide.button].filter(Boolean),
  }))
  review('voiceover', scenes, join('public', 'apps', slug, `review-voiceover-${lang}-${format}.json`))
  const lines = lang === 'ar' ? addTashkeel(script, join('public', 'apps', slug, `vo-script-ar-${format}.json`)) : script

  const files = lines.map((line) => `apps/${slug}/vo-${lang}-${createHash('sha1').update(`${VOICE_ID}${line}`).digest('hex').slice(0, 10)}.mp3`)
  let client
  for (const [i, line] of lines.entries()) {
    const file = join('public', files[i])
    if (existsSync(file)) continue
    client ??= new ElevenLabsClient()
    const audio = await client.textToSpeech.convert(VOICE_ID, {
      text: line,
      modelId: 'eleven_v4',
      languageCode: lang,
      previousText: lines[i - 1],
      nextText: lines[i + 1],
      voiceSettings: { stability: 0.5, similarityBoost: 0.75 },
    })
    await pipeline(Readable.fromWeb(audio), createWriteStream(file))
    console.log(`saved ${file}`)
  }
  return files
}
