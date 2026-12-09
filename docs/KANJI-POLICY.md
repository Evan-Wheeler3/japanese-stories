# Kanji and furigana policy

Owner decision, 2026-12-09. Applies to all future episodes, captions, recall cards, on-screen signs and props. The existing test video and `episodes/001-missing-wallet/dialogue.json` are unchanged.

## Rules
- Write Japanese in hiragana and katakana. Use kanji only from the allowlist below.
- Every kanji on screen carries furigana, every time, including allowlisted ones.
- Write furigana in scripts as `{kanji|reading}`, for example `つくえの{上|うえ}`. Readings are kana only. Use the reading actually spoken in that line (e.g. `{中|なか}`, not a dictionary default).
- If a target word normally uses a kanji outside the list, teach it in kana (財布 → さいふ, 鍵 → かぎ, 机 → つくえ).
- Adding a kanji to the list needs owner approval. Fluent review still checks every reading.

## Allowlist (39)
| Group | Kanji |
|---|---|
| Numbers and money | 一 二 三 四 五 六 七 八 九 十 百 千 万 円 |
| Dates and time | 日 月 年 時 分 |
| Position and size | 上 下 中 大 小 |
| People | 人 子 女 男 |
| Body | 口 目 手 |
| Nature and weekdays | 山 川 木 水 火 金 土 |
| Books | 本 |

These are early, visually simple kanji whose meaning beginners can learn from the shape. The list is the single source of truth in `engine/src/kanjiPolicy.ts`.

## Enforcement
`engine/tests/kanjiPolicy.test.ts` runs in CI. It fails on any non-allowlisted kanji, any kanji without furigana, a kanji reading, or markup that does not match the plain `ja` text. It checks every line of `dialogue.kana-draft.json`.

## Open points for review
- Kana-only lines can be harder to parse. Fluent review and learner testing should decide whether captions use word spacing (わかちがき), e.g. `つくえの 上に あります`.
- Speech synthesis should be fed the reading (`readingText`) where a kanji has more than one reading. Not yet wired into `voices/build_episode.py`.
