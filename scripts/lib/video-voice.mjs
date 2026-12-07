// Voiceover for a listing video, with ElevenLabs (a listing's `voiceId` picks the narrator, else VOICE_ID). One file per scene, named by
// a hash of its line, so only new or changed lines are generated.
import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { createWriteStream, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { sceneSlides } from '../../src/listing/scenes.mjs'
import { addTashkeel, stripTashkeel } from './add-tashkeel.mjs'
import { review } from './review-script.mjs'
import { TEXT_FIX_MODEL, runFixer } from './fix-agent.mjs'
import { briefFile } from './brief.mjs'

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
  // A conversation between two voices (`voices: { a, b }` and a `dialogue` on every scene) is voiced
  // scene by scene with ElevenLabs text-to-dialogue instead of one narrator.
  if (listing.voices && scriptOf(listing).slides.every((slide) => slide.dialogue?.length)) {
    return dialogueFiles({ slug, lang, dir, format, listingFile, listing, scriptOf })
  }
  const { script: draft } = scriptOf(listing)
  const missing = draft.map((line, i) => (line ? null : i + 1)).filter(Boolean)
  if (missing.length) throw new Error(`listing-${lang}.json has no voiceover line for scene(s) ${missing.join(', ')}`)
  // A reel line too short to say anything (a bare slogan) is rewritten from the app brief first.
  if (format === 'reel' && existsSync(listingFile)) fillThinReelLines({ slug, lang, listingFile, scriptOf })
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

  // A listing's `voiceSettings` (e.g. a livelier read: lower stability, more style) override the calm default;
  // they're part of the file name, so changing them makes new files.
  const settings = { stability: 0.5, similarityBoost: 0.75, ...listing.voiceSettings }
  const tag = listing.voiceSettings ? JSON.stringify(settings) : ''
  const voiceId = listing.voiceId || VOICE_ID
  const files = lines.map((line) => `apps/${slug}/vo-${lang}-${createHash('sha1').update(`${voiceId}${tag}${line}`).digest('hex').slice(0, 10)}.mp3`)
  let client
  for (const [i, line] of lines.entries()) {
    const file = join('public', files[i])
    if (existsSync(file)) continue
    client ??= new ElevenLabsClient()
    const audio = await client.textToSpeech.convert(voiceId, {
      text: line,
      modelId: 'eleven_v4',
      languageCode: lang,
      previousText: lines[i - 1],
      nextText: lines[i + 1],
      voiceSettings: settings,
    })
    await pipeline(Readable.fromWeb(audio), createWriteStream(file))
    console.log(`saved ${file}`)
  }
  return files
}

// A reel scene is about 6 seconds: a line has room to name the feature and what the owner gets.
const REEL_MIN_WORDS = { ar: 8, en: 10 }
const words = (line) => stripTashkeel(line || '').trim().split(/\s+/).filter(Boolean).length

function fillThinReelLines({ slug, lang, listingFile, scriptOf }) {
  for (let round = 1; round <= 2; round++) {
    const { slides, script } = scriptOf(JSON.parse(readFileSync(listingFile, 'utf8')))
    // The end line (last) is the closing; only the slide lines are checked.
    const thin = script.slice(0, -1).map((line, i) => ({ line, headline: slides[i].headline, n: words(line) })).filter((l) => l.n < REEL_MIN_WORDS[lang])
    if (!thin.length) return
    console.log(`${thin.length} reel line(s) too short to say anything useful, rewriting them (round ${round})…`)
    runFixer({
      model: TEXT_FIX_MODEL,
      prompt: `The reel voiceover lines below (\`reelVoiceover\` on the listing's reel slides) are bare slogans: too short to say
anything useful. Rewrite each one in ${listingFile}, in ${lang === 'ar' ? 'simple Arabic فصحى, without تشكيل' : 'English'}, as one spoken
sentence of about 6 seconds (${lang === 'ar' ? '9 to 14' : '12 to 18'} words) that names what the app does on that slide AND what the store
owner gets from it, in concrete words (the feature by the name the slide uses, the result for their store). The first
reel line opens on the store owner's problem. Build the lines on the app brief (${briefFile(slug)}: read it) and the
slide's own headline, subhead and cards; claim nothing the brief marks as not verified, and no numbers it doesn't have.
No slogans, no questions without an answer, no "and much more".

Lines to rewrite:
${JSON.stringify(thin.map(({ line, headline }) => ({ line, slide: headline })), null, 2)}`,
      editable: [listingFile],
      log: { dir: join('public', 'apps', slug), what: `thin reel voiceover (${listingFile})`, problems: thin },
    })
  }
}

/**
 * A two-voice conversation: each scene's `dialogue` ([{ speaker: "a"|"b", text, tag }]) becomes one file,
 * voiced in a single take by `listing.voices[speaker]` with eleven_v3 text-to-dialogue (so the turns
 * flow like people talking). The turns go through the clarity review and, in Arabic, تشكيل like any
 * voiceover; `tag` (an eleven_v3 audio tag such as "excited", "laughs") is put in front after تشكيل.
 */
async function dialogueFiles({ slug, lang, dir, format, listingFile, listing, scriptOf }) {
  const read = () => (existsSync(listingFile) ? JSON.parse(readFileSync(listingFile, 'utf8')) : listing)
  review(
    'voiceover',
    () =>
      scriptOf(read()).slides.map((slide) => ({
        line: slide.dialogue.map((t) => t.text).join(' / '),
        onScreen: [read().appName, ...(slide.headline || []), slide.subhead, ...(format === 'reel' ? [] : slide.benefits || [])].filter(Boolean),
      })),
    join(dir, `review-voiceover-${lang}-${format}.json`),
    existsSync(listingFile) ? [listingFile] : [],
  )
  listing = read()
  const scenes = scriptOf(listing).slides.map((slide) => slide.dialogue)
  const flat = scenes.flat().map((t) => stripTashkeel(t.text))
  const spoken = lang === 'ar' ? addTashkeel(flat, join(dir, `vo-script-ar-${format}-dialogue.json`)) : flat
  if (listing.voiceEngine === 'edge') return edgeDialogueFiles({ slug, lang, listing, scenes, spoken })
  let k = 0
  const takes = scenes.map((turns) =>
    turns.map((t) => {
      const voiceId = listing.voices[t.speaker]
      if (!voiceId) throw new Error(`no voice for speaker "${t.speaker}" in listing.voices`)
      return { text: `${t.tag ? `[${t.tag}] ` : ''}${spoken[k++]}`, voiceId }
    }),
  )
  // `dialogueSettings` (e.g. { stability: 0.3 } for a livelier, faster read) are part of the file name.
  const settings = listing.dialogueSettings
  const files = takes.map((inputs) => `apps/${slug}/vo-${lang}-dlg-${createHash('sha1').update(JSON.stringify({ inputs, settings })).digest('hex').slice(0, 10)}.mp3`)
  let client
  const slides = scriptOf(listing).slides
  for (const [i, inputs] of takes.entries()) {
    const file = join('public', files[i])
    // A builder or steps scene shows each app or step on the turn that names it, so its take also keeps when every
    // turn starts (`<file>.json`: { turns: [seconds, ...] }).
    const timed = slides[i]?.hook || slides[i]?.builder || slides[i]?.steps || slides[i]?.support || slides[i]?.tutorial
    const turnsFile = file.replace(/\.mp3$/, '.json')
    if (existsSync(file) && (!timed || existsSync(turnsFile))) continue
    client ??= new ElevenLabsClient()
    const request = { inputs, modelId: 'eleven_v3', languageCode: lang, ...(settings && { settings }) }
    if (timed) {
      const res = await client.textToDialogue.convertWithTimestamps(request)
      writeFileSync(file, Buffer.from(res.audioBase64, 'base64'))
      const turns = inputs.map((_, k) => Math.min(...res.voiceSegments.filter((s) => s.dialogueInputIndex === k).map((s) => s.startTimeSeconds)))
      writeFileSync(turnsFile, JSON.stringify({ turns }))
    } else {
      const audio = await client.textToDialogue.convert(request)
      await pipeline(Readable.fromWeb(audio), createWriteStream(file))
    }
    console.log(`saved ${file}`)
  }
  // `dialogueTempo` (e.g. 1.15) plays every take that much faster, pitch kept (eleven_v3 dialogue has no
  // speed setting): a copy `<file>-x<tempo>.mp3`, with its turn times scaled to match.
  const tempo = listing.dialogueTempo
  if (!tempo || tempo === 1) return files
  return files.map((f) => {
    const out = f.replace(/\.mp3$/, `-x${tempo}.mp3`)
    const src = join('public', f)
    if (!existsSync(join('public', out))) {
      execFileSync('npx', ['remotion', 'ffmpeg', '-y', '-v', 'error', '-i', src, '-filter:a', `atempo=${tempo}`, '-b:a', '192k', join('public', out)])
      console.log(`saved public/${out}`)
    }
    const turnsFile = src.replace(/\.mp3$/, '.json')
    if (existsSync(turnsFile)) {
      const { turns } = JSON.parse(readFileSync(turnsFile, 'utf8'))
      writeFileSync(join('public', out.replace(/\.mp3$/, '.json')), JSON.stringify({ turns: turns.map((t) => t / tempo) }))
    }
    return out
  })
}

/**
 * The free engine (`"voiceEngine": "edge"` in the listing): Microsoft Edge's read-aloud voices through the
 * `edge-tts` CLI (`uv tool install edge-tts`), no key and no credits. Each turn is voiced on its own by
 * `listing.edgeVoices[speaker]` (e.g. ar-SA-HamedNeural, ar-SA-ZariyahNeural) at `listing.edgeRate` (e.g.
 * "+7%", in place of `dialogueTempo`), then the turns are joined with a short pause, and every take keeps
 * when each turn starts (`<file>.json`), like the ElevenLabs takes. `tag`s are ElevenLabs-only and dropped.
 */
const EDGE_GAP = 0.3
const seconds = (file) => Number(execFileSync('npx', ['remotion', 'ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString().trim())

function edgeDialogueFiles({ slug, lang, listing, scenes, spoken }) {
  const voices = listing.edgeVoices || {}
  const rate = listing.edgeRate || '+0%'
  let k = 0
  const takes = scenes.map((turns) =>
    turns.map((t) => {
      if (!voices[t.speaker]) throw new Error(`no voice for speaker "${t.speaker}" in listing.edgeVoices`)
      return { text: spoken[k++], voice: voices[t.speaker] }
    }),
  )
  return takes.map((inputs) => {
    const name = `apps/${slug}/vo-${lang}-edge-${createHash('sha1').update(JSON.stringify({ inputs, rate })).digest('hex').slice(0, 10)}`
    const file = join('public', `${name}.mp3`)
    const turnsFile = join('public', `${name}.json`)
    if (existsSync(file) && existsSync(turnsFile)) return `${name}.mp3`
    const parts = inputs.map((input, i) => {
      const part = join('public', `${name}-${i}.mp3`)
      execFileSync('edge-tts', ['--voice', input.voice, `--rate=${rate}`, '--text', input.text, '--write-media', part])
      return part
    })
    const lengths = parts.map(seconds)
    const turns = lengths.map((_, i) => lengths.slice(0, i).reduce((sum, l) => sum + l + EDGE_GAP, 0))
    // turn, pause, turn, …: one take (the concat demuxer: Remotion's ffmpeg has no asplit)
    const gap = join('public', `${name}-gap.mp3`)
    execFileSync('npx', ['remotion', 'ffmpeg', '-y', '-v', 'error', '-f', 'lavfi', '-t', String(EDGE_GAP), '-i', 'anullsrc=r=24000:cl=mono', '-c:a', 'libmp3lame', '-b:a', '48k', gap])
    const list = join('public', `${name}-list.txt`)
    writeFileSync(list, parts.flatMap((p, i) => [...(i ? [gap] : []), p]).map((p) => `file '${join(process.cwd(), p)}'`).join('\n'))
    execFileSync('npx', ['remotion', 'ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-b:a', '192k', file])
    parts.push(gap, list)
    for (const p of parts) execFileSync('rm', [p])
    writeFileSync(turnsFile, JSON.stringify({ turns }))
    console.log(`saved ${file}`)
    return `${name}.mp3`
  })
}
