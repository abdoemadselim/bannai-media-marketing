# Reference

How the pipeline works, for Claude and anyone changing it. For how to use it, see `README.md`.

## App brief (first, always)

Before anything is captured, written or rendered, Claude writes `public/apps/<slug>/brief.md`: the
intention and solution behind the app (who, the problem, what owners do today, the solution, not
verified, the angle), from the app and the sibling repos (`.claude/skills/app-brief/SKILL.md`).
`render-listing`, `render-app` / `posters`, `video` and `story` stop without it, and the direction and
story copy models are given it. An older `problem.md` counts.

## Listing image for an app (run by Claude)

1. **Capture**: `node scripts/capture.mjs <url> <slug> --paths=/,/orders --lang=ar`
   writes `public/apps/<slug>/NN-desktop.png` (2x) and `capture.json` (per shot, the cards,
   tables and dialogs worth cropping, in screenshot pixels). For an app behind login, run once
   with `--profile=.profile --headed`, sign in, then reuse `--profile=.profile`.
   **Apps embedded in BannAi** (`app.bannai.tech/apps/<slug>/view`) can't be opened by the script.
   Capture them with Claude in Chrome instead: scale the app iframe with CSS
   (`position:fixed; width:innerWidth/s; transform:scale(s)`, s about 1.5-2) so it renders sharp,
   then `zoom` each component with `save_to_disk` and copy the files into `public/apps/<slug>/`.
   Move the pointer away first. Only look: cancel editors, never save, toggle or delete.
2. **Look**: open the app in the browser and read the screenshots. The screens must show
   illustrative data that looks real (never a merchant's); if they don't, seed sample data in the app first.
3. **Write** `public/apps/<slug>/listing-<lang>.json` (see `public/apps/bannai-loyalty/listing-ar.json`):
   2-line `headline` with an `accent` phrase from it, a `subhead`, 4 `benefits`, up to 3 `chips`,
   the app's primary color as `appColor`, and 2-4 **`pieces`**: illustrative cards drawn in the
   app's style (see "Drawn cards" below). The captures are the reference for what to draw; the
   output never shows them. A `slides` array makes a gallery. Write `ar` and `en`.
   (`crops` — boxes into the captures — are only used on a slide with `"useScreenshots": true` or
   with no pieces; avoid them.)
   **No real people.** If product photos show people, list each photo's box in
   `public/apps/<slug>/replace.json` and run `node scripts/replace-art.mjs <slug>` to paste
   illustrations from `public/art/` over them (add an SVG there when none fits). Check at full size
   that no edge of a photo is left.
   Every render (images, posters, video) first has a second model check the text for clarity; a fixer
   agent rewrites what it flags and it's checked again, without stopping: see "Clarity review" in
   `.claude/skills/app-video/SKILL.md`.
4. **Render**: `node scripts/render-listing.mjs <slug> --lang=ar,en` → `out/apps/<slug>/<slug>-listing-<lang>.png`.
   It fails, naming the text, if anything in a card runs past its edge: shorten it.
5. **Check** the PNGs, adjust crops and copy, and render again.

## Drawn cards (pieces)

Slides, the card cover, posters and every video show **illustrative cards drawn in the app's own
style**, never screenshots: sharp at any size, the text is exactly what the file says (so no real
merchant data), and product pictures are illustrations. Write them once per slide (`slides[n].pieces`
in the listing file) or per ad feature (`features[n].pieces` in `props-<lang>.json`); every output
uses them. `scripts/lib/pieces.mjs` draws them. Types and fields:

| type | fields |
| --- | --- |
| `stat` | `label`, `value`, optional `delta` (`down: true` for a fall), `note`, `icon` |
| `record` | `title`, optional `pills`, `lines` (`[{ icon, text }]`), `status`, `icon` or `image` |
| `product` | `title`, `price`, optional `image`, `was`, `badge`, `rating`, `button` |
| `list` | optional `title` + `icon`, `rows` (`[{ title, sub, value, was, pill, check, icon or image }]`); `boxed` draws rows as option cards (`selected`, `flag` on a row); optional `total` + `totalLabel`, `was`, `note`, `button` |
| `chart` | `bars` (numbers), optional `title`, `value`, `compare` (second series), `labels`, `legend` |
| `toggles` | optional `title`, `items` (`[{ label, sub, on }]`) |
| `coupon` | `value`, `title`, optional `sub`, `code`, `icon` |
| `widget` | `title` (the app's window in the storefront), optional `big` + `bigLabel`, `progress` (0-100) + `progressLabel`, `items` (`[{ icon, text, value }]`), `button` |
| `bundle` | `items` (`[{ image, title }]`), `total`, optional `title`, `rows` (`[{ title, value, check }]` under the pictures), `was`, `save`, `button` |
| `swatches` | `colors` (hex list), optional `active`, `custom` (a square for any color), `title`, `sub`, `label`, `options`, `option` |
| `form` | an admin settings card: optional `title`, `sub`, `fields` (`[{ label, value, select, chips, help }]`) |
| `picker` | a storefront picker: `title`, optional `rule`, `status`, `items` (`[{ image, title, price, on }]`), `button`, `buttonOff` |
| `tile` | an admin choice card: `title`, optional `text`, `icon`, `tint` (its own color), `fitLabel` + `fit` (the tinted box) |
| `hint` | `text`, optional `icon` (a full-width notice line) |
| `chat` | the BannAi builder's conversation: `messages` (`[{ me, text }]`, `me: true` for the owner's bubble), optional `title`, `question` (`{ step, text, options, next, skip }`), `meta` (`[{ icon, text }]`), `input` |
| `prompt` | the builder's start box: `title`, optional `badge`, `sub`, `placeholder` or a typed `value`, `suggestions` (`[{ icon, text }]`) |
| `popup` | `title`, optional `text`, `code`, `button`, `icon` (a window over the store page) |
| `bar` | `text`, optional `code`, `button`, `icon` (a full-width bar across the top of the store) |
| `toast` | `text`, optional `sub`, `icon` (a small notice in the corner of the page) |

- `appColor` (the listing's or props' top level) is the app's primary color, from its `src/index.css`;
  `color` on one piece overrides it (a storefront widget in the merchant's chosen color).
- `icon` names: cart, bag, gift, star, truck, percent, tag, ticket, bell, chart, users, user, box,
  coin, clock, eye, settings, search, done, check, up, plus, sparkle, heart, chat, doc, calendar,
  layers, palette, fire, close.
- `image` is a file under `public/`: product illustrations in `public/art/`, rich and colorful (gradients,
  highlights, detail). Draw more in `scripts/make-art.mjs` in the same style and run it, then check
  `out/art-sheet.png`; never a product photo. Give different products different colors.
- Draw each card as close to the real thing as possible: the captured screen's layout, order, labels,
  wording, fields and states (checkboxes, selected option, badges, old prices, disabled buttons) and
  the same product drawings, with believable made-up names and numbers (never "test", never a real
  merchant's data). Draw nothing the screen doesn't have. List the captures a slide copies in its
  `reference` (and a props feature's), so the poster review can compare. Two to four cards fill a
  slide or poster best.

## Card cover and uploading

`node scripts/render-cover.mjs <slug>` writes `out/apps/<slug>/<slug>-cover.jpg` (3200 × 1040), the
wide cover on the app's marketplace card: the first slide's drawn pieces fanned out, no added text
(`cover.pieces` in the listing file picks others).

Upload in the BannAi admin panel, on the app's page: the cover under "Card cover", the slide PNGs and
videos under "Images and video" (one set per language, 12 files, MP4 up to 50 MB), and the name,
description and logo above them.

## Creative directions

Posters and videos are always made in several directions, listed in `directions.json`: each has its own
copy angle (a `brief` for the copywriter model) and its own look per medium (`src/theme.js` `looks`:
exactly three: the green `brand`, the `cream` and the dark `night`).

| id | copy | poster look | video look |
| --- | --- | --- | --- |
| `main` | the files as written | brand | cream |
| `problem` | the owner's problem first, then the fix | cream | brand |
| `bold` | short and punchy | night | night |

`main` reads `public/apps/<slug>/` and writes `out/apps/<slug>/` with the usual names (what
bannai-landing picks up). Every other direction's copy is drafted once by a model from the main files
(`scripts/lib/directions.mjs`, Arabic and English together) into
`public/apps/<slug>/directions/<id>/props-<lang>.json` / `listing-<lang>.json`, rendered to
`out/apps/<slug>/directions/<id>/` with the same file names. Cards and facts always come from the main
file: when it changes, the direction's copy is laid over the new version. Flags on both renderers:
`--directions=all|main|<id>,<id>` and `--redraft`.

## Posters for an app

Posters have no call-to-action button. After rendering, `npm run gallery -- <slug>` builds one page of every
poster (no other text) in `out/apps/<slug>/gallery/`, which Claude publishes as an artifact; its link is kept in
`public/apps/<slug>/gallery.json`.

`npm run posters -- <slug> --lang=ar,en --formats=4x5,9x16`: every direction's posters, each through the
clarity review, the poster review and the fixer rounds. Claude asks only the language first
(`poster-questions.json`), then runs everything (`.claude/skills/app-posters/SKILL.md`).

## Video for an app

`npm run video -- <slug> --format=reel|full|both --lang=ar,en [--voice=false]`: every direction's videos.
The answers are saved in `public/apps/<slug>/video.json`. Claude asks only reel/long/both and the language
first (`video-questions.json`, questions marked `"ask": true`); voice and anything else take the defaults
(see `.claude/skills/app-video/SKILL.md`).

Salla standalone ads and posters: `node scripts/render-app.mjs <slug>` (see the `salla-standalone` skill); posters in every direction, the ad videos for `main`.
Finished posters then go to a second agent that looks at each one; its findings go to a fixer agent
that edits the props and poster layout, and the posters are rendered and reviewed again (up to 3
rounds, logged in `public/apps/<slug>/fixes.json`). Nothing stops for a person. `npm run review:posters -- <slug>` reviews
posters already rendered. See "Poster review and automatic fixes" in `.claude/skills/app-video/SKILL.md`.

## Story video for an app

A problem-then-solution ad, about 45 seconds, 16:9, voiced, told with made-up illustrated characters:
a store owner at her desk at night while chips pile up around her ("BUNDLES: A DISCOUNT CODE"...), the
BannAi wordmark landing on the spoken name, then the app's first three slides with a character each,
then the end card. Text and voice come from `story` in the listing file.

```bash
npm run pulse                     # once: the sound of each chip
npm run story -- <slug> --lang=ar,en
```

Writes `out/apps/<slug>/<slug>-story-<lang>.mp4`. Claude follows `.claude/skills/app-story/SKILL.md`
(storyboard first, then the clarity review, then voice). Characters are drawings in `src/story/Characters.jsx`.
