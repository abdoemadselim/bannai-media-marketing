---
name: app-posters
description: Make the social posters of a BannAi app in several creative directions (each its own copy angle and look), feed 4:5 and story 9:16. Use whenever someone asks for posters, a post, social images or ads as images for an app in this repo, or runs the post / posters skill.
---

# App posters

One question up front, then the app's intention and solution are worked out, then everything is made
without stopping.

## 1. Ask once, at the start

Ask the questions in `poster-questions.json` marked `"ask": true` (today: the language), in one
AskUserQuestion call, using each question's `question`, `header` and `options`. Skip a question the
request already answers ("Arabic posters for app-2" asks nothing). Questions with `"ask": false` are
never asked: they take their `default` unless the request says otherwise.

After that, ask nothing else and wait for nothing: no "which direction?", no "is this OK?", no
confirmation between steps. Every judgment call below is yours. Report at the end.

## 2. Understand the app first: its brief

Before writing or rendering anything, follow `.claude/skills/app-brief/SKILL.md`: research who the app is for, the problem it
solves, what owners do today and what the app changes, and write `public/apps/<slug>/brief.md` (or read
and refresh it if it exists). No questions for this: find it in the sources. The renders refuse to run
without it, and the hook, the order of features and every direction's copy are built on its problem and angle.

## 3. Make sure the props exist

Posters are drawn from `public/apps/<slug>/props-<lang>.json`. If one is missing for a chosen
language, write it yourself from the app's listing file (`listing-<lang>.json`), shaped like
`src/app/example.json`: `hook` (2-line headline naming the merchant's problem, with an `accent` taken
word for word from a line), 2-4 `features` (from the slides: 2-line `headline` + `accent`, a one-line
`caption`, a 1-2 word `chip`, the slide's `pieces` and `reference`), `appColor`, `appName`, `tagline`,
`logo`, `domain` and `endCard` (a headline; no button: posters have no call-to-action button). The
hook names the brief's problem; the features follow the brief's solution order. If the
app has no listing file either, make it first with `.claude/skills/app-listing/SKILL.md` (also
without asking anything).

**The same frame on every poster, for every app.** Each poster opens with the app-name pill at the
top (the logo on its light chip and `appName`, in the look's pill style) and closes with the website
(`domain`, `bannai.tech` unless the app has its own) at the bottom. `appName`, `logo` and `domain`
are required in the main props; every direction takes them from there, so no direction or layout
drops them. Don't remove either, move them or add a different header or footer.

## 4. Render every direction

```bash
npm run posters -- <slug> --lang=<langs> --formats=<formats>
```

This renders the posters once per creative direction in `directions.json` (default all three):

| id | copy | look |
| --- | --- | --- |
| `main` | the props as written (the outcome) | brand green |
| `problem` | opens on the owner's problem, then the fix | cream |
| `bold` | short, punchy, billboard-like | night (dark, copy on the reading side) |

A direction's copy is drafted once by a model from the main props (Arabic and English together),
saved in `public/apps/<slug>/directions/<id>/props-<lang>.json`, and kept in step with the main file's
cards. `--redraft` writes it again; `--directions=main,bold` renders only some. Each direction goes
through the clarity review, the poster review (a second agent opens every poster) and the fixer rounds
by itself, all inside the script: there's nothing to read or do about them. A direction that fails
doesn't stop the others. The render prints one line per poster, the posters still flagged after the
last round, and a "fixes this run" list at the end: that output is the report's source.

To add a direction, add an entry to `directions.json` (`id`, `name`, a `brief` for the copywriter and
a `look` per medium from `src/theme.js` `looks`). There are exactly three looks, the green `brand`,
the `cream` and the dark `night`: every direction uses one of them, never a new one.

## 5. Check

The poster review has already looked at every poster, so don't open them all again. Open poster 0 of
`main` in one language, and every poster the render says is still flagged. Check the app-name pill is at
the top and the website at the bottom. Fix what's wrong (text cut off, a wrapped headline, low contrast) in that direction's props file and render that direction again
(`--directions=<id>`), without asking.

## 6. Publish the gallery and report

After the checks (and after any re-render: run `npm run gallery -- <slug>` again), publish the gallery.
`npm run posters` ends by building `out/apps/<slug>/gallery/`: one page with every poster of every
direction and language, and nothing else (no titles, labels or notes; click a poster to see it full
size). `npm run gallery -- <slug>` rebuilds it alone. Publish it with the Artifact tool, without asking:

- `file_path`: `out/apps/<slug>/gallery/index.html`, `root`: `out/apps/<slug>/gallery`, `files`: the
  map in `out/apps/<slug>/gallery/files.json`, `icon`: `image` on the first publish, `description`:
  one sentence naming the app.
- If `public/apps/<slug>/gallery.json` has a `url`, pass it as `url` so the same page is updated
  (read it first with `action: "read"` if this session hasn't published it); otherwise publish a new
  one and save `{ "url": "<its url>" }` there.
- Don't add anything to the page: it shows only the posters.

Then report, in one message: the gallery link, the brief's one-line angle, where each direction's posters are (`out/apps/<slug>/` for `main`,
`out/apps/<slug>/directions/<id>/` for the others), each direction's hook headline, what the reviews
changed (the render's "fixes this run" list; don't open `fixes.json`, it keeps every past run) and anything
still flagged after the last round.
