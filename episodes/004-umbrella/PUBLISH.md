# Episode 4: publication copy

## Status
- 2026-12-10: the owner approved the draft render ("I approve the draft. Let's get full version"). Final master: `out/episode4-final-1080p.mp4` (not in Git), rendered with `final: true`.
- No fluent review of Episode 4 has been reported here (REVIEW-SHEET.md).
- Title, thumbnail and recap length can still change once the first performance data from Episodes 1–3 is in; the thumbnail below is a first version.

## Title (to decide)
Same pattern as Episodes 1–3. Candidates:
```
Japanese Listening Practice for Beginners | Do You Have an Umbrella?
Japanese Listening Practice for Beginners | Where's My Umbrella?
```

## Description (draft)
```
Learn Japanese with a short, easy story! Haru and Yui are about to go to the konbini when it starts to rain. Haru has an umbrella... but where is it? Not in the umbrella stand, not under the desk, not on the chair. Learn how to ask "Do you have an umbrella?", say "there isn't one", and use 上 (on) and 下 (under). 🌧️☂️

Every line has Japanese subtitles in hiragana, with furigana over any kanji, plus English translations. The speech is slow enough for beginners to follow, and after the story there's a review with a quick quiz so you can practise saying each word yourself.

📚 In this episode you'll learn:
あめ (ame) – rain
かさ (kasa) – umbrella
ほんとう (hontou) – really, true
あります (arimasu) – have, there is
ありません (arimasen) – don't have, there isn't
どこ (doko) – where
下 した (shita) – under
上 うえ (ue) – on, above
つくえ (tsukue) – desk
いす (isu) – chair
みて ください (mite kudasai) – please look
いっしょに (issho ni) – together

💬 Key phrases:
かさは ありますか？ (Kasa wa arimasu ka?) – Do you have an umbrella?
かさが ありません！ (Kasa ga arimasen!) – My umbrella isn't here!
つくえの 下は？ (Tsukue no shita wa?) – Under the desk?
いっしょに いきましょう！ (Issho ni ikimashou!) – Let's go together!

⏱ Chapters
0:00 Story: Where's the umbrella?
1:50 Review: 12 key words
2:40 Key phrases: your turn!
3:03 Quick quiz

Great for complete beginners and JLPT N5 learners. Subscribe for a new short story each episode!

#LearnJapanese #JapaneseForBeginners #EasyJapanese

━━━━━━━━━━
Voices / 音声
VOICEVOX:玄野武宏
VOICEVOX:四国めたん
Music and sound effects: original
━━━━━━━━━━
```
Chapter times: the story ends at 110 s (1:50); recap title 2.5 s and 12 cards × 4 s put the phrases at 160.5 s (2:40) and the quiz at 183 s (3:03). Total 195 s. Add a "Missed Episode N?" line pointing only to an episode that is already public on the release day.

## Tags (draft)
```
learn japanese, japanese for beginners, easy japanese, japanese story, japanese stories for beginners, learn japanese with stories, japanese listening practice, beginner japanese, japanese lesson, japanese vocabulary, JLPT N5, comprehensible input japanese, japanese with subtitles, arimasu arimasen, umbrella in japanese, japanese position words, ue shita, 日本語, やさしいにほんご
```

## Thumbnail
- `out/ep4-thumb/thumbnail.png` (1280×720, not in Git), made by `node --experimental-strip-types scripts/thumbnail-ep4.ts` from engine/.
- The episode's frame at 76 s (Haru points at Momo asleep in his upside-down umbrella, Yui laughing, rain on the window), big yellow "RAINY DAY!" about the whole video, and one small word (かさ). Alternative frame: the empty stand with ? marks (46 s).

## Pinned comment idea
`Where was Haru's umbrella? 😹 How do you say "under" in Japanese? 👇` (answer: 下 / した)

## Shorts (five highlights, draft)
`Ep4Short` (engine/src/shorts/ep4Shorts.ts). Together they cover all 20 story lines. Files `out/shorts/ep4-short-1.mp4` … `ep4-short-5.mp4` (1080×1920, not in Git). Not approved for posting yet. Short 1 carries Shorts test 1 (a 1.1 s cold open on the rain arriving, docs/RESULTS-LOG.md); the version without it is kept locally as `ep4-short-1-before-test.mp4`. Release plan (US Central): episodes/004-umbrella/RELEASE.json. Episode Thu 2026-12-17 noon; its Shorts were moved back a week to follow Episode 2's (owner, 2026-12-10): Pt.1–5 on Fri 2026-12-25 to Tue 2026-12-29, one a day at noon.

| # | Episode time | Lines | Hook (header) |
|---|---|---|---|
| 1 | 0:04.0–0:24.8 | 1–4 | Oh no, it's raining! |
| 2 | 0:24.8–0:48.2 | 5–9 | Where's his umbrella? |
| 3 | 0:48.2–1:05.8 | 10–13 | Under the desk? On the chair? |
| 4 | 1:05.8–1:23.2 | 14–16 | Who took his umbrella? |
| 5 | 1:23.2–1:50 | 17–20 | Let's go together! |

Pinned comments (Japanese from the script only):
1. `What does あめ mean in the story? A) rain B) snow 👇` (A)
2. `How do you ask "Do you have an umbrella?" in Japanese? ☂️👇` (かさは ありますか？)
3. `下 or 上: which one means "under"? 👇` (下 / した)
4. `Who took Haru's umbrella?? 🐱👇`
5. `How do you say "Let's go together!" in Japanese? 👇` (いっしょに いきましょう！)
