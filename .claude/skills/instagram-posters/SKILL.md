---
name: instagram-posters
description: Make Instagram posts for a BannAi app or BannAi itself - feed posters (4:5, 1080×1350) and stories (9:16, 1080×1920) in every creative direction, with the post copy (caption and hashtags) beside every poster. Use whenever someone asks for Instagram posts, stories, a carousel or captions.
---

# Instagram posters

Instagram is where the posters go: portrait feed posts and stories. (Salla's app page needs other
sizes: `.claude/skills/salla-images/SKILL.md`.)

## 1. Ask once, then run

Follow `.claude/skills/app-posters/SKILL.md` for the whole run: the language question from
`poster-questions.json` (only if the request doesn't answer it), the brief, the props, all directions,
the reviews and fixer rounds, the checks and the gallery artifact. Nothing else is asked.

Formats are Instagram's: `--formats=4x5,9x16`.

Every poster keeps the app-name pill (logo + name) at the top and the website at the bottom, like
every app's posters ("The same frame on every poster" in the app-posters skill).

- 4:5 feed (1080×1350): poster 0 is the cover of a carousel, posters 1..n its slides in order. Keep each
  headline readable in the grid's square crop (the middle 1080×1080).
- 9:16 story (1080×1920): one feature per story; keep the top ~250 px and the bottom ~340 px free of
  anything important (the profile bar and the reply box cover them).

## 2. A feature the person asks for

Add it to `public/apps/<slug>/props-<lang>.json` as one more `features` entry (headline + accent,
caption, chip, the slide's `pieces`), from the video or listing slide that already shows it. Any plan
limit goes in the caption and in the props' `keep` list, so every direction and the fixer keep it.

## 3. Post copy beside every poster

Every poster ships with the text to paste under it. Write `public/apps/<slug>/posts-<lang>.json`
(see `public/apps/bannai/posts-ar.json`) before rendering, one entry per poster number (0 = the
overview, 1..n = the features in the props' order):

```json
{ "link": "🔗 الرابط في البايو", "hashtags": ["#بناي", "#سلة", "…"],
  "posts": [{ "poster": 0, "body": ["line", "line", "a question for the comments"] }] }
```

- Don't repeat the headline in `body`: the script opens each post with that direction's own poster
  headline, so one body serves every direction.
- 2-4 short lines from the brief's problem and solution for that poster's feature: say what the thing
  does for the owner (a named app gets its job), in Gulf-friendly Arabic like the posters. End with one
  question for the comments.
- The same facts as the poster and the props' `keep` list: every plan limit (e.g. adjusting only in
  النمو and الاحترافية, the account manager only in الاحترافية), example amounts written as examples
  («مثلًا، بـ40 ريالًا»), nothing the brief marks unverified, no links or prices beyond what the brief has.
- Up to 30 hashtags (keep it to ~8 relevant ones) and under 2,200 characters (the script checks both).

`npm run posters` then writes, beside each direction's posters, `<slug>-poster-<n>-<lang>.txt` (the
ready-to-paste post) and `posts-<lang>.md` (all of that direction's posts with their file names).
`node scripts/post-copy.mjs <slug> --lang=<langs>` rewrites them alone after an edit to the copy file.
Read every `.txt` once before reporting.

## 4. Report

The gallery link, where each direction's files are (posters and their `.txt` post copy), each
direction's hook, what the reviews changed (`fixes.json`) and what's still flagged.
