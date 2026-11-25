// A clarity review by a second model of everything a viewer reads or hears,
// before it's rendered or spent on. Flagged text stops the run until it's
// rewritten, or the review is accepted as is.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { askClaude } from './ask-claude.mjs'

const MODEL = process.env.REVIEW_MODEL || 'sonnet'

const KINDS = {
  voiceover:
    'the voiceover script of a short product video, heard once. Each item is a spoken "line" with what is on screen during it. A suggestion is the rewritten line.',
  copy: 'the on-screen text of marketing images and videos, read at a glance. Each item is the text of one slide or poster. A suggestion lists only the strings to change, as "old → new".',
}

const prompt = (kind) => `You review ${KINDS[kind]}
The audience is Salla store owners who have never seen the app.
«متجر بناي» is the name of BannAi's app marketplace, and the closing call to action «فعّله من متجر بناي» ("Enable it on BannAi") is fixed on every video by design: never flag it, on screen or spoken.
Judge each item for clarity: is the meaning obvious the first time? Flag it only for a real problem: a confusing or ambiguous phrase, a feature or product name that reads like ordinary words, a sentence too long to follow, a claim its scene doesn't support, a grammar or spelling mistake, or a contradiction between items. Do not flag matters of taste, missing diacritics or style you would merely do differently.
Reply with a JSON array only, one object per item, in order: {"ok": true} or {"ok": false, "issue": "<the problem, in English>", "suggestion": "<in the text's language>"}. A suggestion adds no new claims.

Items:
`

const valid = (review, count) => Array.isArray(review) && review.length === count && review.every((r) => r?.ok === true || (r?.ok === false && r.issue && r.suggestion))

function ask(kind, items) {
  const review = askClaude(MODEL, prompt(kind) + JSON.stringify(items, null, 2))
  if (!valid(review, items.length)) throw new Error('the review came back in the wrong shape')
  return review
}

/**
 * Exits, listing the problems, unless every item is clear or the review in
 * `cacheFile` has `"accepted": true`. Reviewed again only when the text changes.
 */
export function review(kind, items, cacheFile) {
  const source = createHash('sha1').update(prompt(kind) + JSON.stringify(items)).digest('hex')
  let saved = existsSync(cacheFile) ? JSON.parse(readFileSync(cacheFile, 'utf8')) : null
  if (saved?.source !== source) {
    console.log(`checking the ${kind}'s clarity with Claude (${MODEL})…`)
    let results
    try {
      results = ask(kind, items)
    } catch (error) {
      console.warn(`retrying once: ${error.message}`)
      results = ask(kind, items)
    }
    saved = { source, accepted: false, items: items.map((item, i) => ({ item, ...results[i] })) }
    writeFileSync(cacheFile, JSON.stringify(saved, null, 2))
  }
  const flagged = saved.items.map((r, i) => ({ ...r, number: i + 1 })).filter((r) => !r.ok)
  if (!flagged.length || saved.accepted) return
  const report = flagged.map((r) => `${r.number}. ${r.item.line ?? r.item.headline?.join(' ') ?? ''}\n   issue:      ${r.issue}\n   suggestion: ${r.suggestion}`).join('\n')
  console.error(
    `\nThe ${kind} has ${flagged.length} unclear item(s) (${cacheFile}):\n${report}\n` +
      `Rewrite them in the source file, or set "accepted": true in the review file to keep them, then run again.`,
  )
  process.exit(1)
}

const TEXT_FIELDS = ['headline', 'subhead', 'caption', 'benefits', 'chips', 'chip', 'button']
const textOf = (block) => Object.fromEntries(TEXT_FIELDS.filter((key) => block?.[key]?.length).map((key) => [key, block[key]]))

/** The on-screen text of a listing file: its slides (with crop labels) and end card. */
export function reviewListingCopy(listing, dir, lang) {
  const slides = (listing.slides || [listing]).map((slide) => ({ ...listing, ...slide }))
  const items = slides.map((slide) => ({ app: listing.appName, ...textOf(slide), labels: slide.crops.map((c) => c.label).filter(Boolean) }))
  if (listing.end) items.push({ app: listing.appName, ...textOf(listing.end) })
  review('copy', items, join(dir, `review-copy-${lang}.json`))
}

/** The on-screen text of a standalone app's props file (render-app.mjs). */
export function reviewAppCopy(props, dir, lang) {
  const items = [props.hook, ...props.features, props.endCard].map((block) => ({ app: props.appName, ...textOf(block) }))
  review('copy', items, join(dir, `review-app-copy-${lang}.json`))
}
