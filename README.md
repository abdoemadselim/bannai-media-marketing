# Bannai Marketing

Posters, listing images and videos for BannAi apps, made by Claude Code on your machine.

## Setup

```bash
npm install
echo "ELEVENLABS_API_KEY=..." > .env.local   # only for voiced videos
```

You also need the `claude` CLI signed in. The scripts use it for copy, reviews and fixes.

## Use it

Open Claude Code in this folder and ask:

| Ask for | Skill | It asks you |
| --- | --- | --- |
| "posters for app-2" | `/app-posters` | Arabic, English or both |
| "a video for app-2" | `/app-video` | reel, long or both; the language |
| "a story video for app-2" | `/app-story` | the language |
| "listing images for <app link>" | `/app-listing` | nothing |

After those questions, everything runs without stopping. Claude first writes the app's brief (who
it's for, the problem, the solution). Then it makes everything in three directions, each with its own
copy and look. The reviews fix problems by themselves. At the end, Claude tells you what was made and
what changed.

## Where things are

- `public/apps/<slug>/`: the app's brief, captures and copy (`listing-<lang>.json`, `props-<lang>.json`)
- `out/apps/<slug>/`: the finished images and videos (the `main` direction)
- `out/apps/<slug>/directions/<id>/`: the other directions
- `public/apps/<slug>/fixes.json`: what the reviews changed

## Commands

Claude runs these for you. They're here in case you want to run one yourself.

```bash
npm run posters -- <slug> --lang=ar,en
npm run video -- <slug> --format=reel|full|both --lang=ar,en
npm run story -- <slug> --lang=ar,en
node scripts/render-listing.mjs <slug> --lang=ar,en
node scripts/render-cover.mjs <slug>
npm run studio                                   # preview in Remotion Studio
```

Add `--directions=main` to make one direction instead of three.

How it all works: `docs/reference.md`. Rules for Claude: `CLAUDE.md`.
