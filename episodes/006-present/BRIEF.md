# Episode 6: なにが ほしいですか？ / What Do You Want?

From the owner's Episodes 6-9 plan (2026-12-15): "Haru gives Momo a present, she plays with the box. ほしい, どうぞ, ありがとう. Haru's room." Planned for Thu 2026-12-24, noon Central. Built straight through like Episode 5. Nothing here has had fluent review yet.

## Story
Christmas Eve in Haru's room (a small tree in the corner). Yui comes in: "What's that?" A present for Momo. Haru asks Momo what she wants, says "Here you go!" and opens the box: a ball! Momo ignores the ball and jumps into the box. "Momo likes the box!"

Haru gives Yui a present too: a scarf. "Thank you!" "You're welcome." Yui asks what Haru wants. "I want cake!" She gives him one, "just one" (a callback to Episode 5's cakes). Then Momo pops out of the box: does she want some too?

## Learning targets (A1)
- **New words (12):** それ, プレゼント, なに, ほしい, どうぞ, ボール, すき, はこ, マフラー, ありがとう, どういたしまして, だけ.
- **Patterns (3):** なにが ほしいですか？ / 〜が ほしいです。 / 〜が すきですね。
- **Also heard:** なんですか, はい, はいりました, え, わあ, ひとつ (preview of Episode 7).
- **Review:** ケーキ (Episode 5), モモちゃん, ハルさん / ユイさん.
- **Kanji:** none.

## Production notes
New shared assets (engine/src/rig/gifts.ts): a present box in two parts (Momo can sit inside), its lid with a bow, a red ball, a soft parcel, a striped scarf (held), Yui's paper bag (no text) and a small decorated tree. New backward-compatible option `scarf` on drawHuman (Yui wears the scarf from line 11; Episode 9 can reuse it). New sound effect twinkle.wav (make-sfx.py).

Reused: Haru's room, Episode 5's cake, the recap kit, the Episode 1 piano, manga fx (title banner, sparkles, hearts, focus lines), sound words コロコロ (the ball rolls), ピョン (Momo's hop), ガサガサ (the box rustles).

Voices: Haru (玄野武宏) and Yui (四国めたん) only, approved settings (voices/cast.json). No new voices.

## Pitch-accent choices (please check)
- どういたしまして: the engine split it into two phrases (ド'ー イタシマ'シテ). Line 12 and recap 611 use the new `kana` field (voices/build_episode.py) with ドーイタシマ'シテ as one phrase.
- ボール: the engine reads it flat (ボール, heiban). Please check.

## Questions for the fluent reviewer
1. Line 1 それは なんですか？ for something Haru is holding: natural, or これ / それ?
2. Line 7 はこに はいりました！ about the cat: natural?
3. Line 9 モモちゃんは はこが すきですね！: natural as an amused remark?
4. Line 10 ユイさんにも プレゼントです。どうぞ。: natural?
5. Line 15 ひとつ だけですよ: natural and friendly?
6. Line 17 モモちゃんも ほしいですか？ (said to the cat): natural?
7. マフラー translated "scarf": fine?
8. On-screen sound words コロコロ, ピョン, ガサガサ, and the title なにが ほしいですか？
