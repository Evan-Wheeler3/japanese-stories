# Episode 7: ラーメンを ください / One Ramen, Please!

From the owner's Episodes 6-9 plan (2026-12-15): "Yui serves Haru at a ramen counter. 〜を ください, ひとつ, いただきます, おいしい. New original ramen-counter set, no real branding." Planned for Wed 2026-12-30, noon Central. Built straight through like Episodes 5 and 6. Nothing here has had fluent review yet.

## Story
Haru walks into a small ramen shop and finds Yui behind the counter in her apron: "Welcome!" She asks what he'd like. "Ramen, please." "Just one?" "Yes, one, please. And some water, please." She brings the water, then the ramen: "It's hot." Haru says いただきます, burns his tongue ("Hot!"), then: "...Delicious!" Yui is glad.

Then Momo peeks out of Haru's bag, sniffing the air. Is she hungry too? Yui brings Momo a small plate of fish. Momo eats every bit; Haru finishes his bowl: ごちそうさまでした. "Thank you very much!"

## Learning targets (A1)
- **New words (12):** いらっしゃいませ, なにに しますか, ラーメン, ください, ひとつ, おみず, あつい, いただきます, おいしい, さかな, ごちそうさまでした, ありがとうございました.
- **Patterns (3):** 〜を ください。 / ひとつ ください。 / なにに しますか？
- **Also heard:** あと, はい, どうぞ (Episode 6), よかった, おなかが すきましたか.
- **Review:** ユイさん / ハルさん, モモちゃん, ひとつ (heard in Episode 6), どうぞ.
- **Kanji:** none.

## Production notes
New shared set (engine/src/rig/ramen.ts): an original ramen counter shop. A plain noren with a circle (no name or logo), a long counter, red stools, a bowls shelf, a stove with a simmering pot, a picture-only menu board (no text), paper lanterns. Props: ramen bowl (eats down, steams), water glass, chopsticks with noodles, a small fish plate (eats down). Yui wears her Episode 2 apron in navy. New sound effect simmer.wav (make-sfx.py, seeded).

Reused: Haru's bag with Momo (Episode 3 style), the recap kit, the Episode 1 piano, manga fx (title banner, steam, sparkles, hearts), sound words ズルズル (slurping), パクパク (Momo eating).

Voices: Haru (玄野武宏) and Yui (四国めたん) only, approved settings (voices/cast.json). No new voices.

## Pitch-accent choices (please check)
- おみず: the engine read おみずを with the accent on ず. Line 7 uses the `kana` field as ア'ト、オミズオ'/クダサ'イ (おみずを, heiban) and recap 706 as オミズ' (heiban). Please check.
- ラーメン, いらっしゃいませ, ごちそうさまでした: engine defaults; please check.

## Questions for the fluent reviewer
1. Line 3 なにに しますか？ from a server to a friend: natural, or would a friend in a shop say something else?
2. Line 5 ひとつですか？ "Just one?": natural?
3. Line 7 あと、おみずを ください。: natural?
4. Line 9 ラーメンです。あついですよ。 when serving: natural?
5. Line 12 …おいしい！ after あつい！: natural?
6. Line 15 モモちゃんも おなかが すきましたか？ (said to the cat): natural, or おなか すいた?
7. Line 16 モモちゃんには、さかなを どうぞ。: natural?
8. On-screen sound words ズルズル, パクパク, and the title ラーメンを ください.
