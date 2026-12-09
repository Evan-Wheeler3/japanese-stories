# Episode 2 shot plan: いくらですか？ (How Much Is It?)

Status: Gate D approved by the owner on 2026-12-09 for the sequence (outside the shop, walking in, lines 1–6, 0:00–0:34.5), with one change: the onigiri picture card stays up about 3 s, not until line 6 ends. Lines 7–24 and the recap below follow the same style. The full episode still needs owner review, fluent review of the new on-screen Japanese and the recap audio, and owner approval before publication. The plan follows docs/LEARNING-VISUAL-DIRECTION.md and docs/KANJI-POLICY.md. Script: `dialogue.kana-draft.json` (Gate A); voices: local VOICEVOX audio (Gate B); set: engine/src/rig/store.ts (Gate C, commit d8c114a). Code: engine/src/episode/ep2.ts, composition `Episode2`. Tests: engine/tests/episode2.test.ts.

## How the times were set
- **Speech:** measured from the Gate B voices (Haru: speaker 11, 0.9 speed, intonation 1.6; Yui: speaker 2, 0.85 speed, 0.25 s gaps).
- **Captions:** appear 0.6 s before the line is spoken and stay at least 1.2 s after it ends, never under 3 s or the reading time (5 Japanese characters/s plus 2.5 English words/s), rounded up to the next 0.5 s. The test checks this rule for every cue.
- **Action beats:** the gaps between lines carry walking, looking around and gestures; nobody waits still.
- **English names:** foods keep their real Japanese name in the English ("onigiri", owner decision 2026-12-09).

## Sets
- **Outside (0:00–0:05.0):** the shopfront on a quiet street (vending machine, bicycles, utility pole, automatic doors). One cut to inside as Haru steps through the doors.
- **Inside (0:05.0 on):** one continuous room, left to right: the entrance with its chime, magazine rack, ATM and copier; the onigiri chiller; the drinks fridge; the counter with the hot-snack case and register. Yui stands behind the counter in a shop apron.

## Continuity
- Haru carries his shoulder bag from Episode 1. Momo is hiding in it: the bag twitches twice (0:02.4 outside, 0:26.6 inside) to foreshadow the reveal in line 19. Nobody remarks on it yet.
- The wallet appears only in line 4, from Haru's pocket, and goes back before line 5.

## Shot list (Gate D sequence)
Each row: caption on screen · line · learning target (keywords bold, underlined and coloured in both languages) · caption hold, held / needed (s) · action · camera · outlined object (light blue, from the spoken word to the caption's end) or why none.

| # | Caption | Line | Learning target | Hold | Action | Camera | Outline |
|---|---|---|---|---|---|---|---|
| – | 0:00–0:05.0 (no caption) | – | Establishing: a Japanese konbini | – | Haru walks along the pavement past the vending machine and bicycles; his bag twitches once. The automatic doors slide open (soft door sound) and he steps in. | Wide street shot following him right to the doors. | None: no dialogue. |
| 1 | 0:05.2–0:08.7 | Yui: いらっしゃいませ！ | **いらっしゃいませ = welcome** | 3.5 / 3.1 | The shop chime rings; Haru walks in looking around. Yui, restocking the back shelf, turns and gives a small bow. Haru's head turns toward her voice. | Wide establishing shot of the whole shop, door to counter. | None: a greeting, no object. |
| 2 | 0:09.0–0:12.5 | Haru: あれ？ ユイさん！ | **あれ = huh** | 3.5 / 3.5 | Haru stops by the drinks fridge, glances away, then a double take; surprised, then delighted, he raises a hand. Yui is surprised too. | Push in to frame Haru and the counter. | None: no object. |
| 3 | 0:13.5–0:20.0 | Yui: あ、ハルさん！ さいふは ありますか？ | **さいふ = wallet**, **ありますか = have you got** | 6.5 / 6.2 | Haru walks up to the counter; Yui waves, then asks with a teasing tilt of the head (callback to Episode 1). Haru looks briefly worried and pats his pocket. | Two-shot at the counter. | None: the wallet is not visible yet. |
| 4 | 0:20.5–0:24.5 | Haru: はい、ここに あります！ | **ここ = right here** | 4.0 / 3.8 | He pulls the wallet from his pocket and shows it proudly at chest height; Yui laughs. | Push in on Haru and the wallet. | Wallet at ここ. |
| 5 | 0:25.0–0:29.5 | Haru: おにぎりは どこですか？ | **おにぎり = onigiri**, **どこ = where** | 4.5 / 4.2 | The wallet goes back in his pocket. He scans the shop left and right with an open-handed asking gesture; the bag twitches again. | Ease back to the two-shot. | None: a question; the shelf is outlined on the answer. |
| 6 | 0:30.0–0:34.5 | Yui: おにぎりは あそこです。 | **おにぎり = onigiri**, **あそこ = over there** | 4.5 / 4.4 | Yui faces out, looks toward the chiller and points across the shop; Haru turns to look. | Pan left so the chiller, Haru and Yui are all in frame. | The onigiri chiller, from おにぎり to the caption's end (one object, both keywords). |

The sequence ends with a 1 s hold (0:34.5–0:35.5) as Haru looks at the chiller; line 7 continues from there.

## Japanese-feel layer (owner feedback on the first preview: "more of a Japanese feel, a little more dramatic")
Code: engine/src/episode/ep2fx.ts.
- **Title banner** いくらですか？ / How Much Is It? slides in over the street shot (0:00.3–0:04.1), adding no time.
- **On-screen sound words** (katakana onomatopoeia): ウィーン as the automatic doors open (0:03.4), ピンポーン on the shop chime (0:05.0). New on-screen Japanese: **needs fluent review**.
- **Manga marks:** focus lines (集中線), a red "!" and a quick camera punch-in on Haru's double take (line 2); a small "!" over Yui; a sweat drop while Yui teases him about the wallet (line 3); sparkles on the wallet (line 4); wobbling "?" marks while he looks for the onigiri (line 5).
- **Word picture card:** owner decision: words kept in Japanese in the English (おにぎり = onigiri) get a picture. When おにぎり is first spoken (line 5) a card with an onigiri picture, おにぎり and "onigiri" bursts into the top-left corner (bounce, turning light rays, sparkles), stays through line 6 and pulses when the word is said again. Captions stay at the bottom, clear of it.
- **Music:** a new original tune in the Japanese yo pentatonic scale on a synthesised plucked string (koto-like), engine/scripts/make-music-ep2.py, at Episode 1's level and ducking.

## Sound
- Voices: the Gate B lines at their cue times.
- Effects (original, engine/scripts/make-sfx.py): automatic door at 0:03.4, shop chime (a rising three-note arpeggio, not any real chain's jingle) at 0:05.0, both under the dialogue.
- Music: the original yo-pentatonic plucked-string tune (above), ducked under every line.

## Gate D
Owner review of the rendered sequence: readable captions, purposeful movement, camera that helps, correct highlights. Fluent review of the final audio and owner approval remain required before publication.

## Lines 7–24 (0:34.5–2:09.0)
| # | Caption | Line | Learning target | Hold | Action | Camera | Outline |
|---|---|---|---|---|---|---|---|
| 7 | 0:35.0–0:38.5 | Haru: ありがとうございます。 | ありがとうございます = thank you | 3.5 / 3.5 | Small bow to Yui; she comes out from behind the counter. Haru heads for the chiller. | Hold wide, then follow left. | None: no object. |
| 8 | 0:41.5–0:46.0 | Haru: ユイさん、これは なんですか？ | **これ = this**, なん = what | 4.5 / 4.2 | He takes a tuna onigiri from the chiller and shows it near himself; "?" marks. | Push in on Haru and the onigiri. | Onigiri in his hand at これ. |
| 9 | 0:46.5–0:51.0 | Yui: それは ツナの おにぎりです。 | **それ = that (near you)**, ツナ = tuna, おにぎり = onigiri | 4.5 / 4.4 | Yui points at the onigiri in Haru's hand. | Two-shot. | The same onigiri at それ and おにぎり. |
| 10 | 0:51.5–0:54.5 | Haru: いくらですか？ | **いくら = how much** | 3.0 / 2.9 | He turns the onigiri over looking for a price; "?" marks. | Hold. | None: a question. |
| 11 | 0:55.0–0:58.0 | Yui: {百\|ひゃく}{円\|えん}です。 | **百円 = 100 yen** | 3.0 / 3.0 | Yui points to the price tag on the chiller rail; the tag grows. | Ease left to the tag. | Price tag at 百円. |
| 12 | 1:01.0–1:05.0 | Haru: おちゃは いくらですか？ | **おちゃ = tea**, いくら = how much | 4.0 / 4.0 | He opens the drinks fridge, takes a bottle of tea and holds it up. | Follow right, push in on the tea. | Tea at おちゃ. |
| 13 | 1:05.5–1:09.5 | Yui: おちゃも {百\|ひゃく}{円\|えん}です。 | おちゃ = tea, も = too, 百円 = 100 yen | 4.0 / 4.0 | Yui nods and gestures at the tea. | Two-shot. | Tea at おちゃ. |
| 14 | 1:12.5–1:16.5 | Haru: これと これを ください。 | **これ = this**, **ください = please** | 4.0 / 4.0 | At the counter he sets down the onigiri, then the tea. | Pan right to the counter. | Onigiri at the first これ, tea at the second. |
| 15 | 1:17.0–1:21.5 | Yui: はい。{二百\|にひゃく}{円\|えん}です。 | **二百円 = 200 yen** | 4.5 / 4.1 | Yui scans both (two beeps, ピッ); the register shows ¥100, then ¥200. | Push in on the register. | Register at 二百円. |
| 16 | 1:22.0–1:25.5 | Haru: はい、どうぞ。 | **どうぞ = here you go** | 3.5 / 3.4 | Wallet out; he puts coins on the counter (clink); Yui takes them. | Two-shot. | Coins at どうぞ. |
| 17 | 1:26.0–1:33.0 | Yui: ありがとうございます。ふくろは いりますか？ | **ふくろ = (shop) bag**, いります = need | 7.0 / 6.6 | A small bow, then she holds up a shop bag. | Hold. | Shop bag at ふくろ. |
| 18 | 1:33.5–1:38.0 | Haru: いいえ、かばんが あります。 | **かばん = bag**, あります = have | 4.5 / 4.2 | He pats his own bag; it twitches. | Hold. | Haru's bag at かばん. |
| 19 | 1:38.5–1:45.0 | Yui: あれ？ かばんの {中\|なか}に なにか いますよ。 | かばん = bag, **中 = in**, なにか = something | 6.5 / 6.3 | The bag wiggles harder (ゴソゴソ); Yui leans over the counter and points; small "!" over Yui; Haru worried. | Push in on the bag. | Haru's bag at かばん. |
| 20 | 1:45.5–1:48.5 | Haru: え？ | – (reaction) | 3.0 / 3.0 | He looks down at the bag; "?" marks. | Hold on the bag. | None: no keyword. |
| 21 | 1:49.0–1:52.0 | Haru: モモ！ | – (name) | 3.0 / 3.0 | The flap swings up and Momo pops her head out (ニャー); focus lines. | Punch in. | None: a name. |
| 22 | 1:52.5–1:57.5 | Yui: モモちゃん、ツナが すきですね。 | ツナ = tuna, **すき = like** | 5.0 / 4.7 | Momo stares at the tuna onigiri on the counter, hearts float up; Yui laughs. | Two-shot. | Onigiri on the counter at ツナ. |
| 23 | 1:58.0–2:02.5 | Haru: おにぎりを もう {一\|ひと}つ ください。 | おにぎり = onigiri, **もう一つ = one more**, ください = please | 4.5 / 4.2 | Sweat drop, a sigh, one finger up. | Hold. | None: "one more" is the gesture. |
| 24 | 2:03.0–2:07.0 | Yui: はい、{百\|ひゃく}{円\|えん}です！ | 百円 = 100 yen | 4.0 / 4.0 | Big smile, holds up another tuna onigiri; Momo closes her eyes, purring (ゴロゴロ). | Pull back for the ending. | None. |

The story ends with a 2 s hold (to 2:09.0).

## Recap (2:09.0–3:34.0)
Same format as Episode 1 (code: engine/src/episode/recap2.ts, script: recap.kana-draft.json, voice: Yui).
- **Title:** ふくしゅう / Review.
- **12 word cards** (the Gate A target words, each with a picture, Yui says it, then "Your turn! Say it."): おにぎり (onigiri), おちゃ (tea), これ (this, near me), それ (that, near you), あそこ (over there), なん (what), いくら (how much), 百 (hundred), 円 (yen), ください (please, give me), ふくろ (shop bag), もう一つ (one more).
- **3 phrases** replayed from the story with a repeat pause: line 8 これは なんですか？, line 12 おちゃは いくらですか？, line 23 おにぎりを もう 一つ ください。
- **Quiz:** a tea bottle, おにぎり or おちゃ? Then Yui pointing at the far chiller, これ or あそこ?

## For the fluent reviewer
New on-screen Japanese not in the approved script: the sound words ウィーン (automatic door), ピンポーン (shop chime), ピッ (scanner), ゴソゴソ (rustling in the bag), ニャー (meow), ゴロゴロ (purring), the title いくらですか？, and the recap (ふくしゅう, the 12 word cards and Yui's recap audio).
