// A clarity review by a second model of everything a viewer reads or hears,
// before it's rendered or spent on. Flagged text goes to a fixer agent that
// rewrites it in the source file, and is reviewed again (up to REVIEW_ROUNDS
// times). The run never stops for a person: what's left is logged and kept.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { askClaude } from './ask-claude.mjs'
import { TEXT_FIX_MODEL, runFixer } from './fix-agent.mjs'
import { drawnPieces, pieceStrings } from './pieces.mjs'

const MODEL = process.env.REVIEW_MODEL || 'sonnet'
const ROUNDS = Number(process.env.REVIEW_ROUNDS || 3)

const KINDS = {
  voiceover:
    'the voiceover script of a short product video, heard once. Each item is a spoken "line" with what is on screen during it. A suggestion is the rewritten line. Also flag a line that says nothing useful: a bare slogan with no feature and no result for the store owner (e.g. "Help shoppers order more."); its suggestion names what the app does in that scene and what the owner gets.',
  copy: 'the on-screen text of marketing images and videos, read at a glance. Each item is the text of one slide or poster. A suggestion lists only the strings to change, as "old → new".',
}

const prompt = (kind) => `You review ${KINDS[kind]}
The audience is Salla store owners who have never seen the app.
«متجر بناي» is the name of BannAi's app marketplace. There is no call-to-action button by design: never ask for one.
The "cards" are drawings of the app's real screens and use the app's own wording: don't flag a card's wording as unclear. If a card and the slide's text disagree, the suggestion changes the slide's text (headline, subhead, benefits), not the card.
Judge each item for clarity: is the meaning obvious the first time? Flag it only for a real problem: a confusing or ambiguous phrase, a feature or product name that reads like ordinary words, a sentence too long to follow, a claim its scene doesn't support, a grammar or spelling mistake, or a contradiction between items. Do not flag matters of taste, missing diacritics or style you would merely do differently.
Reply with a JSON array only, one object per item, in order: {"ok": true} or {"ok": false, "issue": "<the problem, in English>", "suggestion": "<in the text's language>"}. A suggestion adds no new claims.

Items:
`

const valid = (review, count) => Array.isArray(review) && review.length === count && review.every((r) => r?.ok === true || (r?.ok === false && r.issue && r.suggestion))

// Decisions the person made about the wording (a source file's `"keep"`: ["..."]): never flagged or changed.
const keepOf = (files) =>
  files.flatMap((f) => {
    try {
      return f.endsWith('.json') ? JSON.parse(readFileSync(f, 'utf8')).keep || [] : []
    } catch {
      return []
    }
  })
const keepNote = (keep) => (keep.length ? `\nDecided by the owner, so never flag or change these:\n${keep.map((k) => `- ${k}`).join('\n')}\n` : '')

function ask(kind, items, keep = []) {
  const review = askClaude(MODEL, prompt(kind) + keepNote(keep) + JSON.stringify(items, null, 2))
  if (!valid(review, items.length)) throw new Error('the review came back in the wrong shape')
  return review
}

function check(kind, items, cacheFile, keep = []) {
  const source = createHash('sha1').update(prompt(kind) + keepNote(keep) + JSON.stringify(items)).digest('hex')
  let saved = existsSync(cacheFile) ? JSON.parse(readFileSync(cacheFile, 'utf8')) : null
  if (saved?.source !== source) {
    console.log(`checking the ${kind}'s clarity with Claude (${MODEL})…`)
    let results
    try {
      results = ask(kind, items, keep)
    } catch (error) {
      console.warn(`retrying once: ${error.message}`)
      results = ask(kind, items, keep)
    }
    saved = { source, accepted: false, items: items.map((item, i) => ({ item, ...results[i] })) }
    writeFileSync(cacheFile, JSON.stringify(saved, null, 2))
  }
  return saved
}

const fixPrompt = (kind, flagged) => `A clarity reviewer flagged ${KINDS[kind].split('.')[0]}. Rewrite each flagged item in the source
file(s) below: apply the reviewer's suggestion, or a better fix for the same issue. Find each item's text in the file
(Arabic may carry تشكيل there that the item shows without; keep the file's style). Change only the flagged text,
keep its meaning and language, add no new claims (say only what the app really does). Drawn cards ("pieces") copy the
app's real screens: keep their wording as the app has it, and when a card and the slide's text disagree, change the
slide's text (headline, subhead, benefits), not the card. Keep headlines short enough
for one line, and don't add a call-to-action button.

Flagged items:
${JSON.stringify(flagged.map(({ item, issue, suggestion }) => ({ item, issue, suggestion })), null, 2)}`

/**
 * Reviews `build()` (or a list of items) and, when anything is flagged, has a fixer agent rewrite it
 * in `files` (the source files it comes from), then builds and reviews again, up to ROUNDS times.
 * Never stops the run: anything still flagged after that (or with no `files` to fix) is logged and kept.
 * Reviewed again only when the text changes; `"accepted": true` in `cacheFile` keeps it as is.
 */
export function review(kind, build, cacheFile, files = []) {
  const itemsOf = typeof build === 'function' ? build : () => build
  for (let round = 0; ; round++) {
    const keep = keepOf(files)
    const saved = check(kind, itemsOf(), cacheFile, keep)
    const flagged = saved.items.map((r, i) => ({ ...r, number: i + 1 })).filter((r) => !r.ok)
    if (!flagged.length || saved.accepted) return
    const report = flagged.map((r) => `${r.number}. ${r.item.line ?? r.item.headline?.join(' ') ?? ''}\n   issue:      ${r.issue}\n   suggestion: ${r.suggestion}`).join('\n')
    console.warn(`\nThe ${kind} has ${flagged.length} unclear item(s) (${cacheFile}):\n${report}`)
    if (!files.length || round >= ROUNDS) {
      console.warn(`kept as is after ${round} fix round(s); see ${cacheFile}`)
      return
    }
    console.log(`fixing them with a fixer agent (${TEXT_FIX_MODEL})…`)
    runFixer({ model: TEXT_FIX_MODEL, prompt: fixPrompt(kind, flagged) + keepNote(keep), editable: files, log: { dir: dirname(cacheFile), what: `${kind} (${cacheFile})`, problems: flagged } })
  }
}

const TEXT_FIELDS = ['headline', 'subhead', 'caption', 'benefits', 'chips', 'chip', 'button']
const textOf = (block) => Object.fromEntries(TEXT_FIELDS.filter((key) => block?.[key]?.length).map((key) => [key, block[key]]))

/** The on-screen text of a listing file: its slides (with the text on their drawn cards, or crop labels) and end card. */
export function reviewListingCopy(dir, lang) {
  const file = join(dir, `listing-${lang}.json`)
  const build = () => {
    const listing = JSON.parse(readFileSync(file, 'utf8'))
    const slides = (listing.slides || [listing]).map((slide) => ({ ...listing, ...slide }))
    const items = slides.map((slide) => {
      const drawn = drawnPieces(slide)
      return { app: listing.appName, ...textOf(slide), ...(drawn ? { cards: pieceStrings(drawn) } : { labels: (slide.crops || []).map((c) => c.label).filter(Boolean) }) }
    })
    if (listing.end) items.push({ app: listing.appName, ...textOf(listing.end) })
    return items
  }
  review('copy', build, join(dir, `review-copy-${lang}.json`), [file])
}

/** The on-screen text of a standalone app's props file (render-app.mjs). */
export function reviewAppCopy(dir, lang) {
  const file = join(dir, `props-${lang}.json`)
  const build = () => {
    const props = JSON.parse(readFileSync(file, 'utf8'))
    return [props.hook, ...props.features, props.endCard].map((block) => ({ app: props.appName, ...textOf(block), ...(drawnPieces(block) ? { cards: pieceStrings(block.pieces) } : {}) }))
  }
  review('copy', build, join(dir, `review-app-copy-${lang}.json`), [file])
}
