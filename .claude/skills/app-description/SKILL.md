---
name: app-description
description: Write an app's store description - the Salla App Store short description and full App Description, in Arabic and English - from the app's brief. Use whenever someone asks for an app description, short description, store copy or listing text for Salla (or the landing page's about text).
---

# App description

The words merchants read on the app's Salla page (Salla Partners, step 1 «Basic Info»): a short
description for the card and search, and the full description under the images.

## 1. Brief first

Follow `.claude/skills/app-brief/SKILL.md` (write or refresh `public/apps/<slug>/brief.md`) without asking.
The description is the brief told to a merchant: who it's for, the problem, what they get, how to start.
Read the listing's `keep` list (`listing-<lang>.json`) and the brief's "Not verified": every plan limit
is stated where the feature is offered, and nothing unverified is claimed (no store counts, savings or
"minutes" unless the brief has it).

## 2. Write `public/apps/<slug>/description.json`

```json
{ "short": { "ar": "…", "en": "…" }, "long": { "ar": "…", "en": "…" } }
```

- **short**: one sentence, under ~100 characters: the outcome for the owner, not the technology. No
  Arabic diacritics (Salla rejects them in some single-line fields).
- **long**: markdown-ish rich text (Salla's editor takes headings, bold and lists):
  1. one opening line: what the app does for the store;
  2. «لمن؟» / "Who it's for": the owner and the problem, in the owner's terms (brief: Who, Problem, Today);
  3. «ماذا تحصل؟» / "What you get": the brief's solution in its order, one bullet each, the feature in
     bold then what it does; named apps say what each one does (never a bare list of names); plan
     limits in brackets on the bullet;
  4. «كيف تبدأ؟» / "How to start": the real steps (install from Salla, the email link, first action).
- Gulf-friendly Modern Standard Arabic, the same terms as the slides and posters (e.g. «حلول جاهزة»,
  «بكلماتك»). English is a faithful version, not a different pitch.
- No call to action buttons or links, no real merchant names.

## 3. Check

Read it as a merchant: every sentence says something concrete? Every claim is in the brief or on a
screen? Then a second agent's clarity review is welcome (`scripts/lib/review-script.mjs` style); fix
what it flags.

## 4. Paste (only when asked)

In the person's signed-in browser (Claude in Chrome), Salla Partners → the app → «Basic Info»: «Short
Description» and «App Description», each with its AR/EN switch (both languages are required). Replace
existing text only after telling the person what was there. Then «Save Draft» and confirm the save
with `read_network_requests` (`POST …/api/app/<id>/publish` → 201), as in
`.claude/skills/salla-images/SKILL.md`.
