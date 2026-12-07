// Creative directions (directions.json): each one is the same app, cards and facts with its own copy
// angle and its own look. `main` is the files as written (public/apps/<slug>/); every other direction
// lives in public/apps/<slug>/directions/<id>/ (same file names) and renders to
// out/apps/<slug>/directions/<id>/, so the main files and their output names never change.
// A direction's copy is drafted once by a model from the main files (Arabic and English together, so
// they match), then reviewed for clarity like any other copy when it is rendered.
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { askClaude } from './ask-claude.mjs'

const MODEL = process.env.DIRECTION_MODEL || 'opus'
export const DIRECTIONS = JSON.parse(readFileSync('directions.json', 'utf8'))

/** `--directions=all|main|problem,bold` (default all) → the direction objects, in file order. */
export function pickDirections(value = 'all') {
  if (value === 'all' || value === true) return DIRECTIONS
  const ids = String(value).split(',')
  const unknown = ids.filter((id) => !DIRECTIONS.some((d) => d.id === id))
  if (unknown.length) throw new Error(`unknown direction(s): ${unknown.join(', ')} (see directions.json)`)
  return DIRECTIONS.filter((d) => ids.includes(d.id))
}

export const directionDir = (slug, direction) => (direction.id === 'main' ? join('public', 'apps', slug) : join('public', 'apps', slug, 'directions', direction.id))
export const directionOut = (slug, direction) => (direction.id === 'main' ? join('out', 'apps', slug) : join('out', 'apps', slug, 'directions', direction.id))

// The strings a direction rewrites. Cards (`pieces`), chips, benefits, buttons and the story are kept.
const COPY_KEYS = ['tagline', 'headline', 'accent', 'subhead', 'caption', 'voiceover', 'reelVoiceover']
const SKIP = ['pieces', 'crops', 'story', 'reference', 'cover', 'builder', 'steps', 'support', 'tutorial', 'tutorialShared', 'reelText', 'voiceSettings', 'dialogueTempo']

function collect(node, path = [], out = {}) {
  if (Array.isArray(node)) node.forEach((v, i) => typeof v === 'object' && v && collect(v, [...path, i], out))
  else if (node && typeof node === 'object')
    for (const [key, value] of Object.entries(node)) {
      if (SKIP.includes(key)) continue
      if (COPY_KEYS.includes(key) && (typeof value === 'string' || (Array.isArray(value) && value.every((v) => typeof v === 'string')))) out[[...path, key].join('.')] = value
      else if (typeof value === 'object') collect(value, [...path, key], out)
    }
  return out
}

const getAt = (obj, path) => path.split('.').reduce((o, k) => o?.[k], obj)
const setAt = (obj, path, value) => {
  const keys = path.split('.')
  const last = keys.pop()
  keys.reduce((o, k) => o[k], obj)[last] = value
}

const sameShape = (a, b) => (Array.isArray(a) ? Array.isArray(b) && a.length === b.length && b.every((v) => typeof v === 'string' && v.trim()) : typeof b === 'string' && b.trim())

// Applies the rewrite block by block: a block whose accent isn't in its headline keeps the original.
function apply(base, rewritten) {
  const copy = structuredClone(base)
  const original = collect(base)
  for (const [path, value] of Object.entries(rewritten || {})) if (path in original && sameShape(original[path], value)) setAt(copy, path, value)
  for (const path of Object.keys(original).filter((p) => p.endsWith('.accent') || p === 'accent')) {
    const block = path.split('.').slice(0, -1).join('.')
    const lines = block ? getAt(copy, `${block}.headline`) : copy.headline
    const accent = getAt(copy, path)
    if (Array.isArray(lines) && !lines.some((line) => line.includes(accent))) {
      for (const key of ['headline', 'accent']) {
        const p = block ? `${block}.${key}` : key
        if (getAt(base, p) !== undefined) setAt(copy, p, structuredClone(getAt(base, p)))
      }
    }
  }
  return copy
}

const prompt = ({ direction, app, sources, brief }) => `You are the copywriter for a marketing campaign of the BannAi app "${app}" for Salla store owners.
Rewrite the copy below in a new creative direction, keeping every fact. The same strings are given in each language; write
each language natively (Arabic in clear, simple فصحى or the register the original uses; keep Arabic and English matching in meaning).

Direction: ${direction.name}. ${direction.brief}

The app brief (who it's for, the problem, what owners do today, what the app changes). Build the
copy on its problem and angle; claim nothing it lists as not verified:
${brief || '(no brief given)'}

Rules:
- Say only what the original says the app does: no new features, numbers, prices, claims or customer results.
- Keep every key, and the same number of lines in every array. A "headline" is 2 short lines (each fits one line on a poster).
- An "accent" must appear word for word inside one line of the headline in the same block.
- "voiceover"/"reelVoiceover" are spoken: keep them about as long as the original (they fill the same seconds). Write Arabic voiceover without تشكيل.
- Don't change product names or the app's name.
- Make it clearly different from the original, not a light edit.

Reply with a JSON array only: [{"lang": "<lang>", "copy": {<same keys as given, rewritten>}}, ...], one object per language.

${sources.map(({ lang, copy }) => `Language "${lang}":\n${JSON.stringify(copy, null, 2)}`).join('\n\n')}`

const hash = (text) => createHash('sha1').update(text).digest('hex').slice(0, 12)

/**
 * Writes `<file>-<lang>.json` for `direction` from the main files (`file`: "props" or "listing") unless it
 * already exists (`force` redrafts). The direction's look is saved in the file as `look`, and the main
 * file it was made from as `basedOn`: when the main file changes (new cards, fixed data), the
 * direction's copy is laid over the new main file, so cards and facts stay the same in every direction.
 */
export function ensureDirection({ slug, direction, file, langs, brief, force = false }) {
  const kind = file === 'props' ? 'poster' : 'video'
  const target = directionDir(slug, direction)
  const mainFile = (lang) => join('public', 'apps', slug, `${file}-${lang}.json`)
  const targetFile = (lang) => join(target, `${file}-${lang}.json`)
  if (direction.id === 'main') {
    // The main files keep their own look if they set one; otherwise the renderer's default applies.
    return
  }
  for (const lang of langs.filter((l) => !force && existsSync(mainFile(l)) && existsSync(targetFile(l)))) {
    const main = readFileSync(mainFile(lang), 'utf8')
    const current = JSON.parse(readFileSync(targetFile(lang), 'utf8'))
    if (current.basedOn === hash(main)) continue
    writeFileSync(targetFile(lang), JSON.stringify({ ...apply(JSON.parse(main), collect(current)), look: current.look ?? direction.look[kind], basedOn: hash(main) }, null, 2) + '\n')
    console.log(`updated ${targetFile(lang)} from the changed ${mainFile(lang)}, keeping its copy`)
  }
  const todo = langs.filter((lang) => existsSync(mainFile(lang)) && (force || !existsSync(targetFile(lang))))
  if (!todo.length) return
  mkdirSync(target, { recursive: true })
  const bases = Object.fromEntries(todo.map((lang) => [lang, JSON.parse(readFileSync(mainFile(lang), 'utf8'))]))
  const sources = todo.map((lang) => ({ lang, copy: collect(bases[lang]) }))
  console.log(`drafting the "${direction.name}" direction's ${file} copy (${todo.join(', ')}) with Claude (${MODEL})…`)
  let reply = []
  for (let attempt = 1; attempt <= 2 && !reply.length; attempt++) {
    try {
      reply = askClaude(MODEL, prompt({ direction, app: bases[todo[0]].appName, sources, brief }))
    } catch (error) {
      console.warn(`direction draft attempt ${attempt} failed: ${error.message}`)
    }
  }
  for (const lang of todo) {
    const rewritten = reply.find?.((r) => r?.lang === lang)?.copy
    if (!rewritten) console.warn(`no ${lang} copy came back for "${direction.id}": it keeps the main copy, in its own look`)
    writeFileSync(targetFile(lang), JSON.stringify({ ...apply(bases[lang], rewritten), look: direction.look[kind], basedOn: hash(readFileSync(mainFile(lang), 'utf8')) }, null, 2) + '\n')
    console.log(`wrote ${targetFile(lang)}`)
  }
}
