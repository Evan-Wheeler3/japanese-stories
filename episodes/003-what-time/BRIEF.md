# Episode 3: いま なんじですか？ / What Time Is It?

Built straight through with no review stops, as an owner-requested test (2026-12-09: "Just build the whole thing start to finish with no gates as a test"). Nothing here has had fluent review or owner approval yet; both are still required before publication.

## Story
Back in Haru's room (the Episode 1 set). Haru is reading at his desk when Yui rings the bell: their movie starts at four. Haru is relaxed, because his wall clock says one o'clock. But the clock has stopped: Yui's phone says half past three, and his own phone says 3:35. Panic: wallet, keys, phone (the Episode 1 words), bag... and, once again, Momo has climbed into the bag. Haru leaves her on her blanket, says いってきます, and they run. Momo naps under the stopped clock.

## Learning targets (A1)
- New words (12): いま, なんじ, 一時 (いちじ), 三時 (さんじ), 四時 (よじ), はん, とけい, えいが, はやく, ちょっと まって, いきましょう, いってきます.
- Patterns (3): いま なんじですか？ / 〜は 〜時からです。 / 〜時 〜分です。
- Also heard: 三十五分 (さんじゅうごふん), 四十分 (よんじゅっぷん), たいへん, こんにちは.
- Review: さいふ, かぎ, けいたい (Episode 1), かばん, あります.
- Kanji (allowlisted, all with furigana): 一 三 四 五 十 時 分.

## Production notes (reused assets, docs/ASSETS.md)
- Set: Haru's room (src/rig/set.ts) with desk, chair, door and doorbell, Momo's blanket, phone, keys, wallet, Haru's cross-body bag.
- New: a wall clock prop with settable hands (stopped at 1:00), a clock picture card that pops up when a time is said (3:30, 3:35, 3:40), movie tickets.
- Effects (src/fx/manga.ts): title banner, ピンポーン, ! and ? marks, sweat, focus lines on たいへん, ニャー, and the sleep sound word スヤスヤ at the end.
- Sound: doorbell and door effects; music: Episode 1's piano.

## Questions for the fluent reviewer
1. Readings: 四時 よじ, 一時 いちじ, 三時 さんじ, 三十五分 さんじゅうごふん, 四十分 よんじゅっぷん.
2. Line 3 えいがは 四時からですよ: natural as a reminder from a friend?
3. Line 7 けいたいは？ meaning "What about your phone (what does it say)?": clear enough?
4. Line 18 モモ、いってきます！: natural to say to a pet when leaving?
5. Sound words ピンポーン, ニャー, スヤスヤ, and the title いま なんじですか？.
6. Recap card ちょっと まって (without ください) as the word card.
