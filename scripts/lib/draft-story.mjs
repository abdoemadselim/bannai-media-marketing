// Drafts an app's story (the eight chips and the intro line) from the app's own listing, so it is
// built from what the app really does and not made up. The draft is saved into the listing file
// for the person to approve and edit before any voice is made.
import { askClaude } from './ask-claude.mjs'

const MODEL = process.env.STORY_MODEL || 'opus'

const prompt = ({ listing, lang, closing, problem }) => `You write the opening of a short problem-then-solution product video, in ${lang === 'ar' ? 'Arabic (simple فصحى)' : 'English'}.
A made-up person sits at a desk at night while eight chips appear around them. Write THREE different takes, as inventive and varied as you can: different tone (one dry and deadpan, one playful, one dramatic), different everyday tools for the manual way, different wording. Do not reuse a chip between takes. Each chip names one real thing the app does, taken ONLY from the app's slides below, and the clumsy way people do it by hand today: "<thing the app does>: <the manual way>", a few words each, for example "VIOLATIONS: A SPREADSHEET". The manual way is creative framing: ordinary tools (a spreadsheet, a chat message, an email thread, a calendar reminder, doing it by hand), never a named competitor, never a number or a claim about customers that the slides do not support.
THE PROBLEM THIS APP SOLVES, defined first. Build every chip and line on it, not on generic "manual tools":
${problem || '(none given: stop and ask for a problem brief)'}
Chips and lines are what this owner or shopper actually sees and feels because of that problem, and how the app answers it. Never state a number or fact the brief doesn't support.
Rules:
- Exactly 8 chips, covering the app's main features across the slides, in the order of the slides.
${lang === 'ar' ? '' : '- The first three chips are in CAPITALS.\n'}- The "intro" is one spoken line of at most 16 words that ends on the name "${closing}". Make it specific to this app and this take: a sharp observation, a question, a small scene or a confession about the manual way. Do NOT use the stock shape "If your X live in eight different places… it's time for ${closing}", never mention a number of places, and make each take's intro open differently.
- "slides" are three spoken lines (one per slide, about 8 seconds each, at most 22 words) that continue the story in the same voice as the intro and show what the app does for that slide, in your own words, not the slide's subhead. Each take words them differently.
- Say only what the app really does.
Reply with a JSON array of three objects: [{"tone": "<one word>", "chips": [8 strings], "intro": "<one line>", "slides": [3 strings]}, ...]

App: ${listing.appName}
Slides:
${JSON.stringify(
  (listing.slides || []).slice(0, 3).map((s) => ({ headline: s.headline, subhead: s.subhead, benefits: s.benefits })),
  null,
  2,
)}
`

/** `closing`: the name the intro line ends on (the brand, or the app's name). */
export function draftStory({ listing, lang, closing, problem }) {
  const drafts = askClaude(MODEL, prompt({ listing, lang, closing, problem }))
  if (!Array.isArray(drafts) || drafts.length < 2 || drafts.some((d) => d?.chips?.length !== 8 || !d.intro || d.slides?.length !== 3)) throw new Error('the story drafts came back in the wrong shape')
  const { end } = listing
  return drafts.map((d) => ({ tone: d.tone, chips: d.chips, vo: [d.intro, ...d.slides, end.voiceover] }))
}
