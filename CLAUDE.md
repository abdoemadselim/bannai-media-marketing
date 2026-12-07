# bannai-media-marketing (Bannai Marketing)

Marketplace listing images, card covers and videos for BannAi apps, run locally by Claude. See `README.md` to use it and `docs/reference.md` for how it works.

- **Ask the up-front questions once, then never again.** Posters ask the language
  (`poster-questions.json`); videos ask reel, long or both, and the language (`video-questions.json`).
  Only the questions marked `"ask": true`, in one AskUserQuestion call, and only those the request
  doesn't already answer. After that the run is fully automated: never ask anything, wait for or
  confirm anything along the way. Report what was made and what was changed at the end.
- **Understand the app before making anything.** Every skill first writes or refreshes the app brief,
  `public/apps/<slug>/brief.md` (`.claude/skills/app-brief/SKILL.md`): who it's for, the problem, what
  owners do today, what the app changes, what isn't verified, the angle, researched from the app and
  the sibling repos without asking. The renders refuse to run without it, and all copy is built on it.
- **Always several directions.** Posters and videos are made in every creative direction in
  `directions.json` (each its own copy angle and look; `main` is the files as written, the others live
  in `public/apps/<slug>/directions/<id>/` and render to `out/apps/<slug>/directions/<id>/`).
- For posters follow `.claude/skills/app-posters/SKILL.md`; for a video `.claude/skills/app-video/SKILL.md`; for a story video (a problem-then-solution ad
  with made-up illustrated characters) `.claude/skills/app-story/SKILL.md`; to capture an app and make
  its slides and cover `.claude/skills/app-listing/SKILL.md`.
- For Salla's app page (Salla Partners "Features & Media": 1600×900 screenshots, banners, key
  benefits, the YouTube link) follow `.claude/skills/salla-images/SKILL.md`; for Instagram feed posts
  and stories with captions `.claude/skills/instagram-posters/SKILL.md`; for the store description
  (short and full, Arabic and English) `.claude/skills/app-description/SKILL.md`.
- **Output is illustrated, never screenshots.** Slides, the cover, posters and videos show drawn cards
  (`pieces`, see "Drawn cards" in `docs/reference.md`) in the app's style, and product pictures from
  `public/art/`. The captures are only the reference for what to draw: they must still be sharp (2x)
  and show a demo store. A card that runs past its edge fails the render: shorten the text.
- **Drawn cards are as close to the real thing as possible**: copy the captured screen's layout and
  order, its labels and wording, its fields and states (checkboxes, the selected option, badges, old
  prices, disabled buttons) and the same product drawings, changing only the data to the demo store.
  Draw nothing the screen doesn't have (no invented widgets or notices). Each slide lists the captures
  it copies in `reference`; the poster review compares against them.
- In videos, drawn cards rise in once and then hold still: no floating, no slow zoom (scaling drawn
  text frame by frame makes it shimmer). Headlines are Bold with the accent phrase in copper, one
  line each (they shrink to fit rather than wrap).
- **No real merchant data in any image or video**: no real store names, customers, orders, emails or
  logos of a real store. Use a demo store, and look at every shot at full size. If a shot shows real
  data, delete it and say so.
- **Product drawings are rich and colorful**: saturated colors with light-to-shadow gradients,
  highlights and real detail (folds, patterns, labels), never flat or dull. They're made in
  `scripts/make-art.mjs` (run it, then look at `out/art-sheet.png`); add new products there in the
  same style, never as a one-off hand-written SVG. Vary colors across a card (three dresses in three colors).
- No real people and no product photos in any image or video. Fictional, illustrated characters are
  fine (the story video's).
- Every app video ends with `src/components/EndCard.jsx`.
- Reviews fix themselves, they never stop the run: the clarity review (on-screen text and voiceover) and
  the poster review (a second agent looks at every finished poster) send what they flag to a fixer
  agent, which edits the source, and everything is reviewed again (up to 3 rounds). Every fix is
  logged in `public/apps/<slug>/fixes.json`: tell the person what was changed, and what was still
  flagged after the last round.
- **Keep runs light on tokens.** The renders print one line per file, the posters still flagged and a
  "fixes this run" list at the end: report from that output, never by reading `fixes.json` or the
  `review-*.json` files whole (they keep every past run). Don't re-check by eye what the poster review
  already checked: open only what's still flagged plus one sample. Grep large files (`AppPoster.jsx`,
  `pieces.mjs`, `docs/reference.md`, sibling repos) for the part you need instead of reading them whole.
  Clarity fixes run on Sonnet (`TEXT_FIX_MODEL`), poster layout fixes on Opus (`FIX_MODEL`).
- Only look at the app being captured: never save, submit, toggle or delete anything in it.
- Never sign in for the person: they type their own password in the capture window, or use a browser
  they are already signed in to.
- Test data in a captured app ("test", "new product") is replaced in the page with believable titles
  before capture, never in the app itself, and the person is told.
- Brand colors and fonts live in `src/theme.js` (Arabic and English are both Thmanyah Sans) and the
  closing screen in `src/components/EndCard.jsx`.
- **Every poster has the same frame**: the app-name pill (logo + name) at the top and the website
  (`domain`, `bannai.tech` by default) at the bottom, for every app, direction and format. Exactly three looks: the green (`brand`), the
  cream and the dark `night`.
- **No call-to-action button** («فعّله من متجر بناي» / "Enable it on BannAi" or any other) on posters,
  slides, covers or the video end screen. Don't add one back.
- Ask before committing.
- Landing pages for these apps are built in `../bannai-landing` from this repo's `public/apps/<slug>/`
  (logo, captures, `props-<lang>.json`, `listing-<lang>.json`) and `out/apps/<slug>/` (slides, posters,
  cover, videos) with `pnpm media <slug>` there. Keep the file names the scripts write, and make the
  images here, never there.
