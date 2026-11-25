---
name: app-video
description: Make a marketplace video for a BannAi app (short reel or 1-minute explainer, with or without voice). Use whenever someone asks for a video, reel, ad or explainer of an app in this repo.
---

# App video

## 1. Ask first, every time

Read `video-questions.json` and ask all its questions in one `AskUserQuestion` call, using each
entry's `header`, `question` and option `label` / `description`. Ask even if `video.json` already
exists (offer the earlier answer first). Skip a question only if the request already answers it.

Write the chosen `value`s to `public/apps/<slug>/video.json`:

```json
{ "voice": false, "format": "reel", "languages": ["ar"] }
```

## 2. Check the content

The video is built from `public/apps/<slug>/listing-<lang>.json` and its captures. If they don't
exist, make the listing images first (see `README.md`). No real people may show.

Fields the video adds to the listing file:
- `end`: `{ "headline": [..], "accent", "button", "voiceover" }`, the closing card.
- Never add a "sample data" or "illustrative example" note to the video or images.
- per slide, for voice: `voiceover` (full, about 8 seconds spoken) and `reelVoiceover` (about 3 seconds).
- per slide: `reel: true` picks it for the reel (otherwise the first three are used).

Write Arabic voiceover lines as plain text in simple فصحى. Next, the render sends
the whole script to Claude (`claude -p`) for نحو and full تشكيل with case endings. It prints any
grammar fix, rejects a rewrite, and saves the result to `public/apps/<slug>/vo-script-ar-<format>.json`. To fix a
pronunciation, correct the marks there and render again. Say only what the app really does.

## The end screen

Every app video ends on the same screen, `src/components/EndCard.jsx`: logo and name, a two-line
headline with one phrase marked, and the button (default «فعّله من متجر بناي» / "Enable it on
BannAi"). Only the text in `end` changes per app. Don't build another closing scene, and change
this one only if asked.

## Clarity review (images, posters and videos)

Every render first sends its text to a second model (Sonnet): the on-screen copy always, and the
voiceover script when there's voice. If it flags anything, the run stops and saves
`public/apps/<slug>/review-*.json`. Show the person each issue and suggestion and let them choose:
rewrite the text in the source file, or keep it by setting `"accepted": true` in the review file.
Never accept or rewrite without asking.

## 3. Render and check

```bash
npm run video -- <slug>
```

It reads `video.json`, generates any missing voice files, and writes
`out/apps/<slug>/<slug>-<format>-<lang>.mp4`. Check frames before reporting
(`npx remotion still src/index.js Listing-<format> /path.png --frame=N --props=...` or open the mp4).
