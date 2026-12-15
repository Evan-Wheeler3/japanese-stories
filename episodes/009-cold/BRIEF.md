# Episode 9: さむいですね / It's Cold!

From the owner's Episodes 6-9 plan (2026-12-15): "winter walk to the konbini, Episode 2's street. さむい, あたたかい." Planned for Wed 2027-01-06, noon Central. Built straight through like Episodes 5-8. Nothing here has had fluent review yet.

## Story
Winter, on Episode 2's street outside the konbini. Haru (no scarf) and Yui (in the scarf Haru gave her in Episode 6) walk up. "It's cold!" "Yes, very cold." It starts to snow; Yui thinks it's pretty, Haru shivers. "Let's buy a warm drink at the konbini." They go in and come out with two cans of hot cocoa: "Here, a warm cocoa." "Thanks! It's warm!"

Then Yui spots little paw prints in the snow: Momo has followed them, snow on her head, shivering. Yui takes off her scarf and wraps it around Momo: "Here you go." Is Momo warm? Yes, purring. "...But now I'm cold!" Haru laughs: "Let's go home!"

## Learning targets (A1)
- **New words (12):** さむい, とても, ゆき, でも, あたたかい, のみもの, かいましょう, ココア, うしろ, わたし, いえ, かえりましょう.
- **Patterns (3):** さむいですね。 / あたたかい 〜 (adjective before a noun) / 〜を かいましょう。
- **Also heard:** いいですね, はい、どうぞ, ありがとう.
- **Review:** きれい (Episode 8), どうぞ / ありがとう (Episode 6), コンビニ (Episode 2), Yui's scarf (Episode 6).
- **Kanji:** none.

## Production notes
New shared assets (engine/src/rig/winter.ts): a grey winter sky and cool wash over Episode 2's street, snow lying on the pavement (thickening through the episode), seeded falling snow, paw prints, a can of cocoa (no text, a cup picture) with steam, a snow cap for Momo's head and Yui's scarf wrapped on Momo. The street set itself (rig/store.ts drawStoreExterior) is unchanged, so Episode 2 is untouched (frame hashes unchanged). Haru does not carry his bag in this episode.

Reused: the street and konbini doors (Episode 2), auto-door and store-chime sounds, rustle, the recap kit, the Episode 1 piano, manga fx, sound words ブルブル (shivering), ヒラヒラ (flakes drifting), ゴロゴロ (purring).

Voices: Haru (玄野武宏) and Yui (四国めたん) only, approved settings (voices/cast.json). No new voices.

## Pitch-accent choices (please check)
- Line 16 ははは: the engine read it as わわわ (the particle は). Written with the `kana` field as ハ'ハハ、イエニ'、カエリマショ'オ.
- Recap 911 いえ: written as イエ' (the engine read イ'エ alone).
- ゆき (ユキ'), ココア (コ'コア), あたたかい (アタタカ'イ): engine defaults; please check.

## Questions for the fluent reviewer
1. Line 2 はい、とても さむいですね。: natural reply?
2. Line 3 あ、ゆきです！ for "Oh, it's snowing!": natural, or あ、ゆき！ / ゆきが ふって きました?
3. Line 6 コンビニで あたたかい のみものを かいましょう。: natural?
4. Line 8 はい、あたたかい ココアです。 when handing over a can: natural?
5. Line 10 あ… ハルさん、うしろ！: natural for "behind you!"?
6. Line 15 …でも、わたしは さむいです！: natural, or わたしが さむい?
7. Line 16 ははは。いえに かえりましょう！ between friends: natural, or かえろう?
8. On-screen sound words ブルブル, ヒラヒラ, ゴロゴロ, and the title さむいですね.
