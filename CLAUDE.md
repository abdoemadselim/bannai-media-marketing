# bannai-video

Marketplace listing images and videos for BannAi apps, run locally by Claude. See `README.md`.

- **Before generating any video**, follow `.claude/skills/app-video/SKILL.md`: ask its questions
  (`video-questions.json`) and wait for the answers.
- No real people in any image or video.
- Every app video ends with `src/components/EndCard.jsx`.
- A clarity review that flags text stops the render. Show the person the suggestions; never accept or rewrite without asking.
- Only look at the app being captured: never save, toggle or delete anything in it.
- Ask before committing.
