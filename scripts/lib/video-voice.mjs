// Voiceover for a listing video, with ElevenLabs. One file per scene, named by
// a hash of its line, so only new or changed lines are generated.
import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js'
import { createHash } from 'node:crypto'
import { createWriteStream, existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { sceneSlides } from '../../src/listing/scenes.mjs'
import { addTashkeel, stripTashkeel } from './add-tashkeel.mjs'
import { review } from './review-script.mjs'

const VOICE_ID = process.env.VOICE_ID || 'JBFqnCBsd6RMkjVDRZzb'

/**
 * The public/ paths of the scenes' voice files, in scene order (end card last). `dir` is the folder of
 * the listing file (a direction's, public/apps/<slug>/directions/<id>/); the audio stays in the app's folder.
 */
export async function voiceFiles({ slug, lang, listing, format, dir = join('public', 'apps', slug) }) {
  // `listing` is re-read after the voiceover review, which may rewrite lines in the file.
  const listingFile = join(dir, `listing-${lang}.json`)
  const scriptOf = (listing) => {
    const slides = [...sceneSlides(listing, format), { ...listing.end, voiceover: listing.end?.voiceover, reelVoiceover: listing.end?.voiceover }]
    return { slides, script: slides.map((slide) => (format === 'reel' ? slide.reelVoiceover : slide.voiceover)) }
  }
  const { script: draft } = scriptOf(listing)
  const missing = draft.map((line, i) => (line ? null : i + 1)).filter(Boolean)
  if (missing.length) throw new Error(`listing-${lang}.json has no voiceover line for scene(s) ${missing.join(', ')}`)
  // Clarity first (a fixer agent rewrites flagged lines in the listing file), then Arabic is
  // vocalized: both before any credits are spent.
  const scenesOf = (l) => {
    const { slides, script } = scriptOf(l)
    return slides.map((slide, i) => ({
      line: stripTashkeel(script[i]),
      onScreen: [l.appName, ...(slide.headline || []), slide.subhead, ...(format === 'reel' ? [] : slide.benefits || []), slide.button].filter(Boolean),
    }))
  }
  review('voiceover', () => scenesOf(existsSync(listingFile) ? JSON.parse(readFileSync(listingFile, 'utf8')) : listing), join(dir, `review-voiceover-${lang}-${format}.json`), existsSync(listingFile) ? [listingFile] : [])
  if (existsSync(listingFile)) listing = JSON.parse(readFileSync(listingFile, 'utf8'))
  const { script } = scriptOf(listing)
  const lines = lang === 'ar' ? addTashkeel(script, join(dir, `vo-script-ar-${format}.json`)) : script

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
