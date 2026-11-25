# bannai-video

Ads, posters and marketplace listing images for BannAi apps. Everything runs locally.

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
   and 1-3 `crops` (`src`, a short `label`, and optionally an `x`, `y`, `w`, `h` box in image pixels; without it the whole image is used). `columns: 1` gives a wide crop the full collage; a `slides` array makes a gallery. Prefer tight
   crops of one component: text must stay readable at about 430px wide. Write `ar` and `en`.
   **No real people.** If product photos show people, list each photo's box in
   `public/apps/<slug>/replace.json` and run `node scripts/replace-art.mjs <slug>` to paste
   illustrations from `public/art/` over them (add an SVG there when none fits). Check at full size
   that no edge of a photo is left.
   Every render (images, posters, video) first has a second model check the text for clarity and
   stops on unclear items: see "Clarity review" in `.claude/skills/app-video/SKILL.md`.
4. **Render**: `node scripts/render-listing.mjs <slug> --lang=ar,en` → `out/apps/<slug>/<slug>-listing-<lang>.png`.
5. **Check** the PNGs, adjust crops and copy, and render again.

## Card cover and uploading

`node scripts/render-cover.mjs <slug>` writes `out/apps/<slug>/<slug>-cover.jpg` (3200 × 1040), the
wide cover on the app's marketplace card: the first slide's UI pieces, no added text
(`cover.crops` in the listing file picks others).

Upload in the BannAi admin panel, on the app's page: the cover under "Card cover", the slide PNGs and
videos under "Images and video" (one set per language, 12 files, MP4 up to 50 MB), and the name,
description and logo above them.

## Video for an app

`npm run video -- <slug>`, after answering the questions in `video-questions.json` (voice or not,
short reel or 1-minute explainer, language). Claude asks them first: see `.claude/skills/app-video/SKILL.md`.

Salla standalone ads and posters: `node scripts/render-app.mjs <slug>` (see the `salla-standalone` skill).
