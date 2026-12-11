# Episode 2: publication copy

Same format as episodes/001-missing-wallet/PUBLISH.md. Nothing is uploaded from this repository; the owner uploads.

## Status
- Master: `out/episode2-final-1080p.mp4` (not in Git), rendered from commit be44465 with `final: true`: 1920×1080, audio, 214.0 s, −16.4 LUFS.
- 2026-12-09: the owner wrote "Reviewed" after receiving the final render and asked for the publish copy (see PROJECT-STATUS.md).
- The romaji and English in this copy are new text: include them in fluent review if they were not part of it.

## Title
```
Japanese Listening Practice for Beginners | How Much Is It?
```
Same pattern as Episode 1: search words first, the story hook last.

## Description
```
Learn Japanese with a short, easy story! Haru goes to the konbini (Japanese convenience store) and runs into Yui working at the counter. Shop with him and learn how to ask "How much is it?", count in yen, and order onigiri and tea... but someone is hiding in his bag! 🐱

Every line has Japanese subtitles in hiragana, with furigana over any kanji, plus English translations. The speech is slow enough for beginners to follow, and after the story there's a review with a quick quiz so you can practise saying each word yourself.

📚 In this episode you'll learn:
おにぎり (onigiri) – onigiri
おちゃ (ocha) – tea
これ (kore) – this (near me)
それ (sore) – that (near you)
あそこ (asoko) – over there
なん (nan) – what
いくら (ikura) – how much
百 ひゃく (hyaku) – hundred
円 えん (en) – yen
ください (kudasai) – please (give me)
ふくろ (fukuro) – shop bag
もう一つ もうひとつ (mou hitotsu) – one more

💬 Key phrases:
これは なんですか？ (Kore wa nan desu ka?) – What's this?
いくらですか？ (Ikura desu ka?) – How much is it?
おちゃは いくらですか？ (Ocha wa ikura desu ka?) – How much is the tea?
これと これを ください。 (Kore to kore o kudasai.) – This and this, please.
おにぎりを もう一つ ください。 (Onigiri o mou hitotsu kudasai.) – One more onigiri, please.

⏱ Chapters
0:00 Story: How much is it?
2:09 Review: 12 key words
2:59 Key phrases: your turn!
3:22 Quick quiz

Great for complete beginners and JLPT N5 learners. Missed Episode 1? Watch "Where's My Wallet?" on our channel. Subscribe for a new short story each episode!

#LearnJapanese #JapaneseForBeginners #EasyJapanese

━━━━━━━━━━
Voices / 音声
VOICEVOX:玄野武宏
VOICEVOX:四国めたん
Music and sound effects: original
━━━━━━━━━━
```
Chapter times come from the timeline: the story ends at 129 s (2:09); recap title 2.5 s, 12 cards × 4 s, so phrases start at 179.5 s (2:59) and the quiz at 202 s (3:22). The voice credits are required by the VOICEVOX terms (voices/LICENSING.md).

## Tags
```
learn japanese, japanese for beginners, easy japanese, japanese story, japanese stories for beginners, learn japanese with stories, japanese listening practice, beginner japanese, japanese lesson, japanese vocabulary, JLPT N5, comprehensible input japanese, japanese with subtitles, how much is it in japanese, ikura desu ka, japanese shopping phrases, konbini japanese, japanese convenience store, japanese numbers yen, 日本語, やさしいにほんご
```
(434 characters, under YouTube's 500 limit.)

## Thumbnail
- `out/ep2-thumb/thumbnail.png` (1280×720, not in Git), made by `node --experimental-strip-types scripts/thumbnail-ep2.ts` from engine/.
- The episode's own scene at 110.4 s (Momo has just popped out of Haru's bag at the till, Yui laughing), big yellow "GOING SHOPPING!", a large onigiri and one small Japanese word (おにぎり). Owner feedback 2026-12-09: the thumbnail text should be about the whole video, not a phrase (first version said "HOW MUCH IS IT?" with いくら？). Same style as Episode 1: English prominent, little text, heads not cut.

## Pinned comment idea
`Momo wants one more onigiri! How do you ask for "one more, please" in Japanese? 👇` (answer: もう一つ ください)

## Shorts (five highlights)
Rendered by the `Ep2Short` composition (engine/src/shorts/ep2Shorts.ts, shared layout in Short.tsx) from the final master's scenes, captions and audio, same format as Episode 1 (docs/CHANNEL.md). The only new text is English (series header, hook, closing card). Together they cover all 24 story lines. Files: `out/shorts/ep2-short-1.mp4` … `ep2-short-5.mp4` (1080×1920, not in Git), rendered locally from the same voices as the master and normalised to about −16 LUFS. **Approved by the owner for posting on 2026-12-09.** Planned slots (owner, 2026-12-10): one a day at noon Central, Pt.1–5 on Fri 2026-12-18 to Tue 2026-12-22 (docs/CHANNEL.md). CI job `episode2` also renders them (artifact `episode2-shorts`).

| # | Episode time | Lines | Hook (header) | YouTube title |
|---|---|---|---|---|
| 1 | 0:04.2–0:34.8 | 1–6 | Guess who works here! | Japanese Listening Practice \| How Much Is It? Pt.1 |
| 2 | 0:34.8–0:58.4 | 7–11 | What's this? How much? | Japanese Listening Practice \| How Much Is It? Pt.2 |
| 3 | 0:58.4–1:25.8 | 12–16 | Time to pay! | Japanese Listening Practice \| How Much Is It? Pt.3 |
| 4 | 1:25.8–1:52.2 | 17–21 | Something's in his bag... | Japanese Listening Practice \| How Much Is It? Pt.4 |
| 5 | 1:52.2–2:09 | 22–24 | Momo wants tuna! | Japanese Listening Practice \| How Much Is It? Pt.5 |

Upload: title, tags and pinned comment, no description; set "Related video" to the full episode.

Shorts tags:
```
japanese listening practice, learn japanese, japanese for beginners, easy japanese, japanese shorts, japanese story, japanese vocabulary, JLPT N5, beginner japanese, japanese with subtitles, comprehensible input japanese, konbini japanese, how much in japanese, 日本語
```

Pinned comments (only Japanese already in the reviewed script; each ends with `🎬 Full episodes on our channel!`):
1. `Quick check 👀 What does いらっしゃいませ mean? Answer below! 👇` (Welcome!)
2. `How do you ask "How much is it?" in Japanese? 👇` (いくらですか？)
3. `Haru pays for the onigiri and tea. How much is it in Japanese? 💴👇` (二百円 / にひゃくえん)
4. `What does ふくろ mean? A) wallet B) shop bag 👇` (B)
5. `Momo wants one more! How do you say "one more" in Japanese? 🐱👇` (もう一つ / もう ひとつ)
