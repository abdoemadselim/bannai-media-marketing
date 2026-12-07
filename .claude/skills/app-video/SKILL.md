---
name: app-video
description: Make a marketplace video for a BannAi app (short reel or 1-minute explainer, with or without voice). Use whenever someone asks for a video, reel, ad or explainer of an app in this repo.
---

# App video

## 1. Ask once, at the start, then never again

Ask the questions in `video-questions.json` marked `"ask": true` (a reel, a long video or both; English,
Arabic or both) in one AskUserQuestion call, using each question's `question`, `header` and `options`.
Skip any the request already answers. Questions with `"ask": false` (voice) are never asked: they take
the request's answer, else the app's `video.json`, else their `default`.

After that the run is fully automated: ask nothing else, wait for nothing, confirm nothing between
steps. Pass the answers as flags; `npm run video` saves them to `public/apps/<slug>/video.json`:

```bash
npm run video -- <slug> --format=reel|full|both --lang=ar|en|ar,en
```

## 1b. Understand the app first: its brief

Before checking content or rendering, follow `.claude/skills/app-brief/SKILL.md`: research who the app is for, the problem it
solves, what owners do today and what the app changes, and write `public/apps/<slug>/brief.md` (or read
and refresh it if it exists). No questions for this: find it in the sources. The renders refuse to run
without it, and the voiceover and every direction's copy are built on its problem and angle.

## Directions (several variations, always)

Every run makes the videos in every creative direction in `directions.json` (default all three), each
with its own copy angle and look: `main` (the listing as written, cream), `problem` (opens on the
owner's problem, brand green) and `bold` (short and punchy, night). A direction's listing copy (headlines,
subheads, voiceover) is drafted once by a model from the main listing files, Arabic and English together,
into `public/apps/<slug>/directions/<id>/listing-<lang>.json`; the cards, benefits and facts stay the
main file's (and follow it when it changes). Each direction is reviewed for clarity, voiced and rendered
by itself. `--directions=main,bold` limits the run, `--redraft` writes a direction's copy again. Voice
costs ElevenLabs credits per direction.

## 2. Check the content

The video is built from `public/apps/<slug>/listing-<lang>.json`: each scene shows its slide's drawn
`pieces` (illustrated cards, never the captures). If they don't
exist, make the listing images first (see `docs/reference.md`). No real people may show.

Fields the video adds to the listing file:
- `end`: `{ "headline": [..], "accent", "button", "voiceover" }`, the closing card.
- Never add a "sample data" or "illustrative example" note to the video or images.
- per slide, for voice: `voiceover` (full, about 8 seconds spoken) and `reelVoiceover` (about 6 seconds,
  12-18 English words / 9-14 Arabic). A reel line is never a slogan: it names what the app does in that
  scene and what the store owner gets ("Show matching add-ons on the product page, so every order picks up
  one more item", not "Add-ons in one tap."). The first reel line opens on the brief's problem. Lines
  under 10 English / 8 Arabic words are rewritten from the brief by a fixer agent before any voice is made,
  and the clarity review flags empty lines.
- per slide: `reel: true` picks it for the reel (otherwise the first three are used).

Write Arabic voiceover lines as plain text in simple فصحى. Next, the render sends
the whole script to Claude (`claude -p`) for نحو and full تشكيل with case endings. It prints any
grammar fix, rejects a rewrite, and saves the result to `public/apps/<slug>/vo-script-ar-<format>.json`. To fix a
pronunciation, correct the marks there and render again. Say only what the app really does.

## Story videos

For a problem-then-solution ad told with made-up illustrated characters (not a feature tour), use
`.claude/skills/app-story/SKILL.md` instead: it has its own storyboard step and `npm run story`.

## The end screen

Every app video ends on the same screen, `src/components/EndCard.jsx`: logo and name, a two-line
headline with one phrase marked, and no button. (It used to show «فعّله من متجر بناي» / "Enable it on
BannAi"). Only the text in `end` changes per app. Don't build another closing scene, and change
this one only if asked.

## Clarity review (images, posters and videos)

Every render first sends its text to a second model (Sonnet): the on-screen copy always, and the
voiceover script when there's voice. What it flags goes to a fixer agent (Opus) that rewrites those
strings in the source file (`listing-<lang>.json` or `props-<lang>.json`), and the text is reviewed
again, up to 3 rounds (`REVIEW_ROUNDS`). The run never stops for the person: anything still flagged
after that is kept and stays in `public/apps/<slug>/review-*.json`. Every fix is logged in
`public/apps/<slug>/fixes.json`; tell the person what changed when you report.

## Poster review and automatic fixes

When posters are rendered (`node scripts/render-app.mjs <slug>`), a second agent (Sonnet, Read tool
only) opens every poster and looks for what a viewer would notice: text cut off or overlapping, cards
clipped or squeezed, broken Arabic, low contrast, empty or crowded layouts, screenshots, photos or
real store data, numbers that don't add up, and spelling. Its findings are saved in
`public/apps/<slug>/review-posters-<lang>.json`.

Its findings go straight to a fixer agent (Opus), which may edit only the app's `props-<lang>.json`
and the poster layout `src/app/AppPoster.jsx` (never the card renderer shared with slides, the cover
and videos). The posters are rendered and reviewed again, up to 3 fix rounds (`--rounds=N`); a fix that
breaks the render goes back to the fixer with the error. Nothing stops for the person: what's still
flagged after the last round is kept, and the ad videos are rendered after, from the fixed props.
Every change is logged in `public/apps/<slug>/fixes.json`; tell the person what was changed and what
was left. `--no-fix` only reviews, `--no-image-review` skips both. `npm run review:posters -- <slug>`
reviews posters already rendered without fixing.

## 3. Render and check

```bash
npm run video -- <slug>
```

It reads `video.json`, generates any missing voice files, and writes
`out/apps/<slug>/<slug>-<format>-<lang>.mp4` for `main` and the same names under
`out/apps/<slug>/directions/<id>/` for the other directions. The render prints one line per video and a
"fixes this run" list at the end; Remotion's progress is kept out of the log (`REMOTION_VERBOSE=1` shows it).

Check a few frames before reporting, at `--scale=0.5` (enough to see cut-off or wrapped text):
the opening, one feature scene and the end card of `main` in one language, and the opening frame of
each other direction (they share the same scenes, only the copy and look change)
(`npx remotion still src/index.js Listing-<format> /path.png --frame=N --scale=0.5 --log=error --props=<out>/props-<format>-<lang>.json`).
Fix what's wrong in that direction's listing file and render it again (`--directions=<id>`), without asking.
Report every video's path, each direction's opening headline, and what the reviews changed (from the
"fixes this run" list; don't open `fixes.json`, it keeps every past run).
