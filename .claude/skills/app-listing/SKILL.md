---
name: app-listing
description: Capture a BannAi app and make its listing slides and card cover (Arabic and English). Use whenever someone gives an app link or asks for listing images, screenshots, slides or a cover for an app in this repo. Videos build on this.
---

# App listing: capture, write, render

The listing file (`public/apps/<slug>/listing-<lang>.json`) and its captures are what slides, covers
and videos are made from. Make them first and make them good. The full steps are in `docs/reference.md`;
this is the order of work and the judgment calls.

## 1. Settle, without asking

Never ask and never wait: the run is automated. Languages come from the request, else both Arabic and
English. For an app behind a login, use a browser the person is already signed in to (Claude in
Chrome). Never sign in for them and never type their password; if no signed-in browser is available,
that is the one thing to report back instead of capturing.

## 1b. Understand the app first: its brief

Before capturing or writing anything, follow `.claude/skills/app-brief/SKILL.md`: research who the app is for, the problem it
solves, what owners do today and what the app changes, and write `public/apps/<slug>/brief.md` (or read
and refresh it if it exists). No questions for this: find it in the sources. The renders refuse to run
without it, and the headline, the order of slides and the benefits come from its problem, solution and angle (not from the order of the screens).
Capturing the app is part of the research: look at it first, write the brief, then capture what the
brief's solution needs.

## 2. Capture

Pick the way (`docs/reference.md`, "Listing image for an app"):
- **Script** (`node scripts/capture.mjs`) for an app with its own address, signing in once in its window.
- **Claude in Chrome** in the person's own signed-in browser for apps embedded in BannAi (load the
  `claude-in-chrome` skill first). Scale the app iframe with CSS so it renders sharp, zoom one
  component at a time with `save_to_disk`, and copy the files into `public/apps/<slug>/`.
  Only look: cancel editors, never save, submit, toggle or delete.

Sharpness is the point: a zoom of about 450 to 900 screenshot pixels comes out at full resolution, a
full-screen zoom is shrunk. Move the pointer to a blank area first (no hover shadows, no cursor in
the shot), and start each crop a little outside the component so no edge is clipped. Capture every
language from that language's screens.

## 3. Make the content fit for marketing

- Look at every capture at full size. The screens must show a demo store: no real store names,
  customers, orders, emails or logos. If they don't, seed sample data in the app first.
- Test data ("test", "new product") is not shown. In the page only, never in the app's data, replace
  such titles with believable ones before zooming (a `TreeWalker` over text nodes plus a
  `MutationObserver` to keep it after the app re-renders), the same in every language. Don't invent
  features, fields or numbers the app doesn't have. Tell the person the shots show replaced text.
- No real people: if product photos show people, list each photo's box in `replace.json` and run
  `node scripts/replace-art.mjs <slug>` to paste illustrations over them. Check at full size that no
  edge of a photo is left.

## 4. Write

Follow `docs/reference.md`: a two-line headline with an accent phrase, a subhead, four benefits, up to three
chips, `appColor` (the app's primary color), and 2-4 drawn `pieces` per slide ("Drawn cards" in
`docs/reference.md`). Draw each card from a capture, as close to the real thing as possible: the same layout,
order, labels, wording, fields and states (checkboxes, the selected option, badges, old prices) the
screen shows, nothing it doesn't, and set the slide's `reference` to those captures. Only the data
changes: believable made-up names, numbers and product illustrations (`public/art/`, more via
`scripts/make-art.mjs`). The output never shows the captures themselves. Say only what the app really does, in the words its screens use. Add `end` and, for
videos, each slide's `voiceover` and `reelVoiceover`. For a story video also add `story`
(`.claude/skills/app-story/SKILL.md`).

## 5. Render and check

```bash
node scripts/render-listing.mjs <slug> --lang=ar,en
node scripts/render-cover.mjs <slug>
```

The text is checked for clarity first. What it flags is rewritten in the listing file by a fixer agent
and reviewed again (up to 3 rounds); the run never stops for the person. Fixes are logged in
`public/apps/<slug>/fixes.json`: say what changed when you report.

Open every PNG at full size before reporting. Fail the render (and fix it) when: any text is too small
or soft to read, a card's text runs past its edge (the render stops on this), a card shows something
the app doesn't have, Arabic isn't right to left, or any
real data or real person shows. After a person points one out, check every image of that kind (all
languages), not just the one named.
