// Feeds the poster review back to a fixer agent, which edits the app's poster props and the
// poster layout to fix each problem. render-app.mjs then renders and reviews again.
// The fixer may edit only the direction's props-<lang>.json (public/apps/<slug>/[directions/<id>/]) and src/app/AppPoster.jsx
// (poster-only), never the shared card renderer that slides, the cover and videos use.
import { join } from 'node:path'
import { FIX_MODEL, runFixer } from './fix-agent.mjs'

const prompt = (flagged, slug) => `You fix marketing posters for the BannAi app "${slug}" that a reviewer flagged.
The posters are rendered with Remotion from the props files; the layout is src/app/AppPoster.jsx, which draws the
props' illustrated cards ("pieces") with DrawnCollage (src/listing/ListingVideo.jsx) and the card renderer
scripts/lib/pieces.mjs (its CSS is \`piecesCss\`). These files are large: read only what a problem needs.
- A text problem (wording, spelling, a line too long) is fixed in the props file alone: don't open the code.
- A layout problem: Grep AppPoster.jsx for the part involved and read that region, not the whole file.
- Changing a card's fields: Grep docs/reference.md for "Drawn cards" and read that section only.

DrawnCollage and pieces.mjs are shared with listing slides, the cover and videos: don't edit them. To change how
cards sit on a poster, do it in AppPoster.jsx (its own props to DrawnCollage, or a <style> scoped to the poster).

Each props feature's \`reference\` lists the real app screens (captures under public/) its cards copy. Open them:
the cards should be as close to the real thing as possible: the same layout, fields, labels, states and wording as
the screen, with only demo data. Pieces support checkboxes, option cards, old prices, pickers, forms and tiles
(docs/reference.md, "Drawn cards").

A props file may set \`look\` (brand, cream or night, from directions.json): the poster's color treatment. Keep it;
a layout fix in AppPoster.jsx must work in every look.

Product pictures come from public/art/ (list them with Glob). For a dull, repeated or mismatched picture, point
the card at a better or differently colored file there (for dresses: dress-sage, dress-pink, dress-taupe,
dress-blue, dress-red); you can't draw new art here, so say so when nothing fits.

Rules that always hold:
- Posters stay illustrated: drawn cards and drawn product pictures from public/art/, never screenshots or photos.
- No real store names, customers, emails or logos; no real people.
- Headlines are one line each (they shrink to fit rather than wrap), with the accent phrase kept.
- Text changes stay true to what the app does and add no new claims; keep Arabic text in Arabic and English in English.
- Posters have no call-to-action button: never add one back.
- Keep the code valid: the next render fails on a syntax error. Make the smallest change that fixes the problem,
  and a layout change must work for every poster (both 4x5 and 9x16, both languages, any app), not just these files.

You can open the flagged images with Read to see them. Fix every problem you can. Leave one you can't fix within
these files and rules, and say why.

Flagged posters and their problems:
${JSON.stringify(flagged, null, 2)}`

/** Returns the fixer's list of changes and problems left. */
export function fixPosters(flagged, { slug, langs, dir = join('public', 'apps', slug) }) {
  console.log(`\nfixing ${flagged.length} flagged poster(s) with a fixer agent (${FIX_MODEL})…`)
  return runFixer({
    prompt: prompt(flagged, slug),
    editable: [...langs.map((lang) => join(dir, `props-${lang}.json`)), 'src/app/AppPoster.jsx'],
    log: { dir: join('public', 'apps', slug), what: `posters (${dir})`, problems: flagged },
  })
}
