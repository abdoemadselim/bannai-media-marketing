// A visual review by a second agent of finished images (posters), after they're
// rendered: it opens each file (Read tool only) and reports what a viewer would
// notice is wrong. Flagged images go to a fixer agent (fix-posters.mjs) and are rendered and
// reviewed again; what's left after the last round stops the run.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { askClaude } from './ask-claude.mjs'

const MODEL = process.env.IMAGE_REVIEW_MODEL || process.env.REVIEW_MODEL || 'sonnet'

const prompt = (files, context) => `You review finished marketing posters for a BannAi app, before they are published.
Open every file below with the Read tool and look at it at full size. ${context}
Each poster is illustrated on purpose: drawn cards in the app's style and drawn product pictures, never screenshots or photos.
«متجر بناي» is BannAi's app marketplace. Posters have no call-to-action button by design: never ask for one.

Flag a poster only for a real problem a viewer would notice:
- text cut off, running past its card or the poster edge, overlapping other text or a card, or a headline line that wraps
- cards touching each other with no gap between them (a full-width note right against the card above it)
- product pictures that look flat, dull, blurry or low quality, or the same picture repeated where the products differ
- a call-to-action button (posters have none by design)
- cards overlapping each other badly, clipped by the edge, or squeezed so their text wraps awkwardly (one word or number per line)
- broken text: missing glyphs or boxes, Arabic letters not joined, Arabic and English mixed in the wrong order, numbers or currency split from each other
- text hard to read (low contrast, too small at phone size)
- a layout clearly off: large empty areas, the cards much too small, or crowding
- a screenshot, a photo, a real person, or anything that looks like a real store's data (store names, customer names, emails, logos)
- a drawn card that isn't close to the real screen it copies (the reference captures, when given): a different
  layout or order, missing or invented fields, labels or states (checkboxes, selected option, badges, old prices),
  different wording than the app uses, or product pictures that don't match. The drawing should look like the app,
  with only demo data in it.
- a contradiction: numbers that don't add up within a card (an old price lower than the new one, a discount that doesn't match), or text that doesn't match the card it's on
- spelling or grammar mistakes
Do not flag matters of taste or things you would merely do differently.

Reply with a JSON array only, one object per file, in the order given:
{"file": "<file name>", "ok": true} or {"file": "<file name>", "ok": false, "problems": [{"where": "<which part of the poster>", "issue": "<the problem, in English>", "suggestion": "<how to fix it>"}]}

Files:
${files.map((f) => resolve(f)).join('\n')}
`

const valid = (review, files) =>
  Array.isArray(review) && review.length === files.length && review.every((r) => r?.ok === true || (r?.ok === false && Array.isArray(r.problems) && r.problems.length))

function ask(files, context) {
  const dirs = [...new Set([...files.map((f) => dirname(resolve(f))), resolve('public', 'apps')])]
  const review = askClaude(MODEL, prompt(files, context), { tools: 'Read', dirs, timeout: 900_000 })
  if (!valid(review, files)) throw new Error('the image review came back in the wrong shape')
  return review
}

const sha1 = (data) => createHash('sha1').update(data).digest('hex')

/**
 * Returns the flagged images (`[{ file, problems }]`), printing their problems, or [] when every
 * image looks right or the review in `cacheFile` has `"accepted": true`. Each image is cached by its
 * own bytes: in a fix round only the posters that changed are opened again (a text fix re-renders a
 * few; a layout fix all of them). The caller fixes them (fix-posters.mjs) or stops the run.
 */
export function reviewImages(files, cacheFile, context = '') {
  if (!files.length) return []
  const promptKey = sha1(prompt([], context))
  const previous = existsSync(cacheFile) ? JSON.parse(readFileSync(cacheFile, 'utf8')) : null
  const key = (file, hash) => `${resolve(file)}:${hash}`
  const known = new Map(previous?.prompt === promptKey ? (previous.images || []).filter((r) => r.hash).map((r) => [key(r.file, r.hash), r]) : [])
  const hashes = files.map((f) => sha1(readFileSync(f)))
  const todo = files.filter((f, i) => !known.has(key(f, hashes[i])))
  if (todo.length) {
    console.log(`reviewing ${todo.length} of ${files.length} image(s) with a second agent (${MODEL}); the rest are unchanged since their review…`)
    let results
    try {
      results = ask(todo, context)
    } catch (error) {
      console.warn(`retrying once: ${error.message}`)
      results = ask(todo, context)
    }
    todo.forEach((file, i) => {
      const hash = hashes[files.indexOf(file)]
      known.set(key(file, hash), { ...results[i], file, hash })
    })
  }
  const saved = { prompt: promptKey, accepted: todo.length ? false : Boolean(previous?.accepted), images: files.map((f, i) => known.get(key(f, hashes[i]))) }
  writeFileSync(cacheFile, JSON.stringify(saved, null, 2))
  const flagged = saved.images.filter((r) => !r.ok)
  if (!flagged.length) {
    console.log(`image review: all ${files.length} look right`)
    return []
  }
  if (saved.accepted) return []
  const report = flagged
    .map((r) => `${r.file}\n${r.problems.map((p) => `   - ${p.where}: ${p.issue}\n     suggestion: ${p.suggestion}`).join('\n')}`)
    .join('\n')
  console.error(`\nThe image review flagged ${flagged.length} of ${files.length} image(s) (${cacheFile}):\n${report}\n`)
  return flagged
}
