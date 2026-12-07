# BannAi story video: «عبدالله وعبدالعزيز»

**Status (2026-12-07): rendered.** Decided: one narrator (Ghawi), account-manager scene in, a new
ending, long 16:9, Arabic only, a new video next to the current BannAi one. The live script (lines,
captions, cards) is `public/apps/bannai-vs-story/listing-ar.json`; render with
`npm run versus -- bannai-vs-story` (`--no-voice` for a free layout check). Output:
`out/apps/bannai-vs-story/bannai-vs-story-versus-ar.mp4`. The draft below is kept for reference; the
reviews changed some wording since (see `public/apps/bannai-vs-story/fixes.json`).

**Changes (2026-12-07):** renamed Mahmoud → **عبدالله** (without BannAi) and Faris → **عبدالعزيز** (with
BannAi); the image files keep their old names (`mahmoud-*.png`, `faris-*.png`). The adjust example is now
a list of customers close to a reward in ولاء بناي («قريبون من المكافأة»), not profit by city. The build
scene says he built it with his own words only («بكلماته فقط»). A "how to start" scene (the previous
BannAi video's four steps) plays before the end card. Length about 2:35.

A comparison story: Mahmoud runs his store without BannAi, Faris runs his with it. It's built on what
BannAi really offers: lots of ready solutions on one subscription, adjusting them in your own words,
and building any app. The "build" example is the same as the current video's (win back customers who
stopped buying, with a coupon).

- **Length:** about 60 seconds, 16:9.
- **Layout:** split screen the whole time. Mahmoud is on the right, in grey tones with clutter. Faris
  is on the left, in BannAi green.
- **Characters:** made-up cartoon figures generated with GPT from one sheet
  (`public/story/characters/sheet.png`), cut into transparent PNGs with
  `node scripts/cut-characters.mjs public/story/characters/sheet.png public/story/characters faris mahmoud`.

## Cast and poses

| File | Faris (red shemagh, with BannAi) | File | Mahmoud (curly hair, without BannAi) |
|---|---|---|---|
| `faris-1.png` | waves, calm (scene 1) | `mahmoud-1.png` | waves, calm (scene 1) |
| `faris-2.png` | hand on chin, thinking (2, 5, 8) | `mahmoud-2.png` | hand on chin, worried (2, 5, 8) |
| `faris-3.png` | at the desk typing, focused (4, 7, 10) | `mahmoud-3.png` | at the desk, stressed, sweat drop (3, 9) |
| `faris-4.png` | presents with an open hand, happy (7, 10) | `mahmoud-4.png` | on the phone, impatient (6, 9) |
| `faris-5.png` | coffee in hand, relaxed (11, 12) | `mahmoud-5.png` | holding bills, tired (3, 11) |
- **Voice:** one narrator (still to be decided, see below).

## Script

| # | On screen | Narrator |
|---|---|---|
| 1 | Both at their desks, with a store name over each laptop | هذا محمود، وهذا فارس. الاثنان عندهما متجر في سلة. |
| 2 | One goal appears between them: **ربح أوضح، وسلة أكبر** | والاثنان يريدان الشيء نفسه: يعرفان ربحهما الحقيقي، ويبيعان أكثر في كل طلب. |
| 3 | **Mahmoud:** app cards stack up, each with its own monthly bill | محمود يشترك في تطبيق للأرباح، وتطبيق للعروض، وتطبيق للولاء… وكل تطبيق باشتراك منفصل. |
| 4 | **Faris:** «حلول جاهزة» opens and the same three cards switch to «مفعّل» one after another | فارس يفتح بناي، ومن «حلول جاهزة» يفعّل الثلاثة… باشتراك واحد. |
| 5 | Both need the same thing: **تقرير الربح حسب المدينة** | بعد أسبوع، احتاج كل منهما تقريرًا يبيّن ربحه من كل مدينة. |
| 6 | **Mahmoud:** sends an email to the app's developer, and calendar pages flip by | محمود راسل مطوّر التطبيق… وما زال ينتظر. |
| 7 | **Faris:** types the request into BannAi, and the report appears in the preview | وفارس كتبه لبناي بكلماته، ورآه في المعاينة بعد لحظات. |
| 8 | New idea: **استرجاع العملاء المتوقفين بكوبون** | ثم جاءتهما فكرة: يرجعان العملاء الذين توقفوا عن الشراء، بكوبون خصم. |
| 9 | **Mahmoud:** searches the app store with no results, then gets an agency quote with "weeks" on it | محمود لم يجد تطبيقًا يفعلها كما يريد، فطلب عرض سعر من شركة برمجة: أسابيع من الانتظار. |
| 10 | **Faris:** describes the idea, answers «سؤال 1 من 4», and the app is built | وفارس وصف الفكرة لبناي، وأجاب عن أسئلة قليلة، وبنى التطبيق بنفسه. |
| 11 | Wide shot: Mahmoud surrounded by bills and waiting, Faris relaxed | محمود: فواتير كثيرة، وطلبات تنتظر. فارس: متجره يعمل كما يريد. |
| 12 | EndCard | الفرق؟ بناي. حلول جاهزة تعدّلها، وأي تطبيق تبنيه، باشتراك واحد. |

### Optional scene (after 10): the account manager

| # | On screen | Narrator |
|---|---|---|
| 10b | **Faris** busy; a chat with his account manager, and the change arrives | وفارس إذا انشغل؟ مدير حسابه في بناي يعدّل له ويبني. (الباقة الاحترافية فقط) |

## Left out on purpose

- **Prices:** the plans are still changing.
- **Hard time claims:** the script says «بعد لحظات», not "2 minutes".
- **Competitors:** Mahmoud's apps aren't named.

## Open questions

1. **Who speaks?** One narrator, Mahmoud and Faris voicing their own lines, or a narrator plus a short
   line from each?
2. **Tone toward Mahmoud:** relatable and a bit unlucky, or more comedic?
3. **Account manager scene (10b):** in or out? It adds about 6 seconds.
4. **Ending line:** «الفرق؟ بناي.», «كن فارس.», or another line?
5. **Format and language:** long 16:9, a reel or both? Arabic only?
6. **Replace or add:** does this replace the current BannAi video (`public/apps/bannai`) or sit next to
   it as a new video (like `bannai-shipping-story`)?

## Build work

The current story template (`src/story/`) is one owner surrounded by chips. It has no split screen and
no second character, so this video needs a new two-character, split-screen layout.
