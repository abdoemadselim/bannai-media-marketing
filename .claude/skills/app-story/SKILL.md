---
name: app-story
description: Make a story video of a BannAi app, a problem-then-solution ad told with made-up illustrated characters (a late-night opening where chips pile up around a store owner, the BannAi wordmark landing on the spoken name, then the app's slides, then the end card). Use whenever someone asks for a story video, a character video, a problem-solution ad, or "a video with people" for an app in this repo.
---

# App story video

A 16:9 video, about 45 seconds, voiced, in Arabic and English. It is a story script with characters,
not a feature tour: first the problem (the store owner's tools, piling up as chips), then the app.

## Characters are always made up

The people are flat vector drawings in `src/story/Characters.jsx` (a store owner, a shopper). They are
never real people, never drawn to look like a real or identifiable person, and never a voice clone.
This repo's rule "no real people in any image or video" still holds: if someone asks for real footage,
photos of real people, or an AI avatar of a real person, say it isn't done here. Fictional illustrated
characters are fine. Add a character by adding a kind in `Characters.jsx`.

## 0. Understand the app first: its brief

Before any chips or lines, follow `.claude/skills/app-brief/SKILL.md` and write (or refresh)
`public/apps/<slug>/brief.md`: who has the problem, what they do today, what the app changes (only what
the app really has), what is not verified, and the angle. An older `problem.md` counts as the brief.
Don't wait for the person: carry on once it's written. `npm run story -- <slug> --draft` refuses to run
without it, and builds the chips and lines on it: generic "manual tool" jokes are not a story.

## 1. Settle, without asking

Ask only the language question from `video-questions.json` (English, Arabic or both), once at the
start, unless the request answers it; the length is always the 16:9 story and voice follows
`.claude/skills/app-video/SKILL.md` section 1. After that, never ask and never wait: the run is automated. Follow one case across the slides unless the
request asks for the problem opening only.

## 2. Write the storyboard

Use this shape, in the person's own format if they give one:

| Time | What is on screen | Voiceover |
| --- | --- | --- |
| 0:00-0:03 | Close, late evening: the store owner at her desk in laptop glow. Small BannAi wordmark in the top corner from frame 1. Three white chips type in and stay (0.0 s, 0.9 s, 1.8 s) | none until 0:02 |
| 0:03-0:06 | Five more chips cascade in, faster, until eight surround her. The full-size wordmark lands on the spoken name | An intro line written for this app (an observation, question or small scene about the manual way) that ends on the app's name |
| then | One scene per slide (headline, subhead, a character, the slide's drawn cards), then `EndCard` | the slide's line, then `end.voiceover` |

Rules for the chips (the draft step follows them too): they say how store owners cope today ("BUNDLES: A DISCOUNT CODE"), they are
creative framing and not features, never name a competitor or another Salla app, and never claim a
number or fact the app doesn't support. Eight chips, the first three in capitals. The intro line and the slide lines are never a stock formula
(not "If your X live in eight different places... it's time for BannAi"): write them from this app, in
the take's own voice, and vary how each take opens. Flag any chip that
asserts something strong and soften it yourself. Say only what the app really does in the slide
scenes. Don't wait for the person: go on to the draft.

## 3. Draft `story` from the app, then write it into each listing file

The story is built from the app's own slides, not invented from scratch. Draft it (no voice credits):

```bash
npm run story -- <slug> --draft --lang=ar,en
```

A separate model call reads each listing's first three slides and writes **three different takes**
(dry, playful, dramatic: its own tone, tools and wording each), because the local `claude` CLI has no
temperature setting and variety has to be asked for. Each chip pairs one real feature of the app with
the clumsy way it is done by hand. Take 1 is saved into the listing files, all takes into
`public/apps/<slug>/story-drafts-<lang>.json`. Pick the strongest take yourself (take 1 unless another is
clearly better), put it in `story`, and keep Arabic and English matching in meaning. It refuses to replace an existing
`story` unless `--force` is added. For a bolder take, hand the same slides to a fresh agent (the Agent
tool) with the brief "write eight chips, an intro line and three slide lines, as inventive as you can, from only what
these slides say", then check each chip against the slides yourself.

The `story` block, in `public/apps/<slug>/listing-<lang>.json` beside `slides` and `end`:

```json
"story": {
  "chips": ["8 strings, the first three in capitals"],
  "vo": ["intro line ending on the brand", "slide 1 line", "slide 2 line", "slide 3 line", "end line"]
}
```

`vo` has exactly five lines: the intro, one per slide of the first three (written for the story, in the
same voice as the intro, not the slide's feature `voiceover`), then the end card (`end.voiceover`). The scenes use the first three `slides` and their
`pieces` (drawn cards, see "Drawn cards" in `docs/reference.md`), so those must exist; the captures they are
drawn from must show no real merchant data.
Write Arabic as plain فصحى, the render adds نحو and تشكيل.

## 4. Render

```bash
npm run pulse                      # once: the low "hit" sound for each chip
npm run story -- <slug> --lang=ar,en
```

It runs the clarity review (the chips, then each spoken line against what is on screen while it
plays), has a fixer agent rewrite anything flagged in the listing file and reviews again (up to 3
rounds, never stopping for the person), then makes the voice and renders
`out/apps/<slug>/<slug>-story-<lang>.mp4` and `props-story-<lang>.json`. Fixes are logged in
`public/apps/<slug>/fixes.json`; say what changed when you report. Voice spends
ElevenLabs credits (key in `.env.local`, never printed), so run it only once the lines are settled.

The wordmark lands when the intro line ends on the brand, so it can come after 0:05 if the line is
long; shorten the line to bring it earlier.

## 5. Check

Look at stills of the opening (chips on, face tired), the wordmark landing, each slide scene and the
end card, in each language (`npx remotion compositions src/index.js --props=out/apps/<slug>/props-story-<lang>.json`
shows the length; stills use `Story-full` and the same props file). Arabic chips run right to left.
Nothing may be cut at an edge, and no real data or real people may show. The mp4s can't be heard: say
you haven't listened, and suggest the person does (in the final report, without waiting).
