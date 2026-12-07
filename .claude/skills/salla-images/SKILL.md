---
name: salla-images
description: Make the images for an app's Salla App Store page (Salla Partners "Features & Media") at Salla's exact sizes, and upload them to the app's publish page as a draft. Use whenever someone asks for Salla app images, Salla listing/store page images, or to upload images or the video to portal.salla.partners.
---

# Salla app page images

Salla's app page is not a social feed: its slots have fixed sizes, and portrait posters don't fit them.
Make each slot's image at its size, then (if asked) upload and save as draft.

## 1. What Salla asks for (Features & Media, checked 2026-12-01)

| slot | size | count | made from |
| --- | --- | --- | --- |
| Screenshots | 1600×900 (16:9) | at least 3, more with «Add Screenshot» | the posters in landscape (preferred, 2026-12-03): `AppPoster-16x9` from the problem direction's props (cream), one per poster, at `--scale=1.6667` (3200×1800) → `out/apps/<slug>/salla/screenshot-poster-<n>-<lang>.png` (see step 2c). The listing slides (`scripts/render-listing.mjs`) are the fallback |
| Promotional Banner (optional) | 1400×600 | 1 | `node scripts/render-salla.mjs <slug>` → `out/apps/<slug>/salla/promo-banner-<lang>.png` |
| Embedded App Banner (required to submit) | 1200×440, max 512 KB | 1 | same script → `embedded-banner-<lang>.jpg` (JPEG, quality lowered until under 512 KB) |
| Key Benefits (required to submit) | 800×800 + a title and description per benefit, in Arabic and English | 3 slots | same script → `benefit-<n>-<lang>.png`, text from `salla-<lang>.json` |
| Educational Video (Basic Info) | a YouTube link | 1 | `public/apps/<slug>/salla.json` `youtube` |

The posters (`app-posters`, 4:5 and 9:16) are for Instagram (`instagram-posters`), never these slots.

## 2. Make the screenshots

1. The brief first (`.claude/skills/app-brief/SKILL.md`), then the listing file
   (`public/apps/<slug>/listing-<lang>.json`; make it with `.claude/skills/app-listing/SKILL.md` if missing).
2. Every plan limit the brief or the person names goes into the listing's `keep` list and onto the
   slide that offers it (e.g. for `bannai`: editing ready solutions only in الاحترافية and المؤسسات;
   the account manager only in المؤسسات). The clarity review enforces `keep`.
3. Render, then open every slide at full size: no text cut off, no wrapped headline, no real merchant data.
   Fix the listing file and render again.

## 2c. Poster screenshots (the default)

The user prefers the posters' look on the Salla page, in the problem direction's cream theme (`public/apps/<slug>/directions/problem/props-<lang>.json`; for bannai, 2026-12-03). Render that direction's posters landscape,
after the poster run has passed its review (`.claude/skills/app-posters/SKILL.md`):

```bash
for n in 0 1 2 3 4 5; do
  P=$(node -e "const d=require('./public/apps/<slug>/directions/problem/props-<lang>.json');d.poster=$n;console.log(JSON.stringify(d))")
  npx remotion still src/index.js AppPoster-16x9 out/apps/<slug>/salla/screenshot-poster-$n-<lang>.png --props="$P" --scale=1.6667
done
```

`AppPoster` lays a 16:9 frame out as the copy column on the reading side and the same drawn cards
beside it. Look at each at full size before uploading.

## 2b. Banners and benefits

Write `public/apps/<slug>/salla-<lang>.json` (see `public/apps/bannai/salla-ar.json`): `banner`
(`headline` 2 lines + `accent`, `sub`, `pieces`: drawn cards from the listing slides) and `benefits`
(`title` and `description`, each `{ar, en}`, plus the `pieces` the image shows). Then
`node scripts/render-salla.mjs <slug> --lang=<lang>`; it fails if anything runs past its edge or a
headline wraps. Look at every image at full size.

Benefit copy says what each thing does: a named app gets its job next to its name («تطبيقك المحاسبي
يحسب ربحك الحقيقي»), never a bare list. Salla's form limits (checked 2026-12-01):
- benefit titles reject Arabic diacritics (ِ ّ): write titles that need none («تعديل أي حل بكلماتك»);
- descriptions are at most 255 characters;
- Arabic and English are both required; the AR/EN switch on one field switches all of them;
- there are 3 benefit slots (no add button), so pick the 3 strongest.

## 3. Upload (only when asked) and save as draft

Uploading publishes to the person's partner account: do it when they ask, in their own signed-in
browser (Claude in Chrome; load the `claude-in-chrome` skill). Never sign in for them.

1. Open `salla.json` `portal` (or the link given), step 3 «Features & Media».
2. Upload each image to a Screenshots `file-input` with `file_upload` (find the empty inputs with `find`;
   never click the upload box, it opens a native picker). Click «Add Screenshot» for each extra slot.
3. Banners and benefits: upload to their `file-input`s the same way; to replace a benefit image, upload
   to that benefit's input again. Type each title and description in Arabic, switch to EN, type English.
   Fill bottom-up: error lines appearing or clearing move the fields, so take a screenshot before each
   click into a field.
4. For the video: step 1 «Basic Info», the «Educational Video» field, type the YouTube link.
5. Click «Save Draft» (never «Next» to submit). The «Last saved» label doesn't refresh; confirm the save
   with `read_network_requests`: a `POST …/api/app/<id>/publish` returning 201.
6. Record what was uploaded and when in `public/apps/<slug>/salla.json`.

Report: what was uploaded where, what's still empty, and anything on the page
that looks stale (e.g. a short description from an old test app) without changing it.
