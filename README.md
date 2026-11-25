# bannai-video

Ads, posters and marketplace listing images for BannAi apps. Everything runs locally.

## Listing image for an app (run by Claude)

1. **Capture**: `node scripts/capture.mjs <url> <slug> --paths=/,/orders --lang=ar`
   writes `public/apps/<slug>/NN-desktop.png` (2x) and `capture.json` (per shot, the cards,
   tables and dialogs worth cropping, in screenshot pixels). For an app behind login, run once
   with `--profile=.profile --headed`, sign in, then reuse `--profile=.profile`.
2. **Look**: open the app in the browser and read the screenshots. The screens must show
   illustrative data that looks real (never a merchant's); if they don't, seed sample data in the app first.
3. **Write** `public/apps/<slug>/listing-<lang>.json` (see `public/apps/bannai-loyalty/listing-ar.json`):
   2-line `headline` with an `accent` phrase from it, a `subhead`, 4 `benefits`, up to 3 `chips`,
   and 2-3 `crops` (`src`, `x`, `y`, `w`, `h` in image pixels, a short `label`). Prefer tight
   crops of one component: text must stay readable at about 430px wide. Leave ~60px of top padding
   for the label tag. Write `ar` and `en`.
4. **Render**: `node scripts/render-listing.mjs <slug> --lang=ar,en` → `out/apps/<slug>/<slug>-listing-<lang>.png`.
5. **Check** the PNGs, adjust crops and copy, and render again.

Videos and posters: `node scripts/render-app.mjs <slug>` (see the `salla-standalone` skill).
