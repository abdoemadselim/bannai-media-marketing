---
name: app-brief
description: Understand a BannAi app before making anything for it - who it is for, the problem it solves, what store owners do today, and what the app changes - written to public/apps/<slug>/brief.md. Every other skill here (listing, posters, video, story) runs this first; also use it when someone asks what an app is for or to write or refresh an app's brief.
---

# App brief: the intention and solution first

Nothing is captured, written or rendered for an app until its brief exists. Slides, posters, videos and
every direction's copy are built on it: the screens show *what* the app does, the brief says *why it
exists* and *for whom*. The renderers refuse to run without it (`scripts/lib/brief.mjs`).

This step doesn't ask the person anything (the skill's up-front questions are the only ones). Find
the answers yourself, and mark what you couldn't confirm as not verified.

## 0. Reuse it when it's current

If `brief.md` exists and the app hasn't changed since it was written (no newer captures, listing or
props files in `public/apps/<slug>/`, and the request doesn't say the app changed), use it as it is
and skip the research below. Researching again costs a lot and changes nothing.

## 1. Research, from real sources only

Search before you read: Grep the sibling repos for the app's name and slug, and read only the files
and sections that match. Never read a whole directory or a whole large file (a lockfile, a build, a
data dump), and stop as soon as each section below has a source.

Read, in this order, and note which file each point comes from:
- The app's own brief or prompt: `../app-gaps` (search for the app's name or slug), the builder chat or
  prompt it was made from if it's in the repos.
- The app itself: its screens (open it, or the captures in `public/apps/<slug>/`), its labels and
  settings, its code if it's in a sibling repo (`src/`, the Salla data it reads or writes).
- How Salla works for this: `../agent-platform/skills` (store API glossary, scenarios), `../builder`.
- What BannAi is and how it talks: `../bannai`, `../bannai-marketing`.
- An existing `listing-<lang>.json` / `props-<lang>.json`, as a claim to check, not as a source.

Never invent a feature, a number, a customer or a result. If no source supports something, it goes
under "Not verified" and no copy claims it.

## 2. Write `public/apps/<slug>/brief.md`

In English, short, with these sections (the render checks they exist):

```markdown
# <App name>: the intention and solution

## Who
The Salla store owner it's for (size, kind of store, who runs it), and the shopper if the app shows in the storefront.

## The problem
The one real problem, in the owner's words: what goes wrong, when, and what it costs them. Cite the sources.

## Today
What the owner does now without the app (the manual way, the workaround, what they give up). Framing, not statistics.

## The solution
What the app does about it, feature by feature, only what the app really has (the screens' own names).
For each: the outcome for the owner or shopper.

## Not verified
Anything assumed and not confirmed in a source; any number (none is claimed unless a source has it).

## Angle
The one-sentence promise the campaign is built on, and the moment that shows the problem best.
```

## 3. Check it, then go on

Re-read it against the app's screens: every solution point is on a screen, every problem point has a
source, nothing says more than the sources. Then carry on with the skill that called this one, without
waiting. If the brief already exists, read it, update it when the app has changed, and use it.

The headline promise, the hook and the order of features come from the brief's problem and angle, not
from the order of the screens.
