# Representative sequence: the cat clue (about 33 seconds)

Draft plan for Gate D (motion and pacing). Uses the Gate C-approved rig (`engine/src/rig`), the kana draft script (`dialogue.kana-draft.json`, lines 24–29, still pending fluent review) and docs/LEARNING-VISUAL-DIRECTION.md. Separate from the existing test video, which stays unchanged.

Why this stretch: it carries most of the episode's target vocabulary (さいふ, どこ, もうふ, 上, 下), has a visible object for every key word, and needs real acting (crouching, walking, pointing, lifting).

Caption holds use the draft reading policy (`engine/src/captionQA.ts`: at least 3 s; 5 Japanese characters/s plus 2.5 English words/s). Captions are screen-space, bottom third; Japanese large with furigana above the allowed kanji, English beneath. Keywords are emphasised the same way in both languages (bold, underline and colour, never colour alone).

| # | Time | Line | Learning target | Caption hold | Character action | Camera | Object highlight |
|---|---|---|---|---|---|---|---|
| 1 | 0–6 s | 24 Haru: モモ、さいふはどこ？ | さいふ = wallet, どこ = where | 3.2 s needed, held 4.5 s | Haru walks in, crouches by Momo, open hand asking. Momo looks up, tilts head, blinks. | Slow push-in from wide room to a two-shot on Haru and Momo. | None: the wallet is not visible yet. |
| 2 | 6–11.5 s | 25 Yui: モモちゃん、どこにいくの？ | どこ = where, いく = go | 4.2 s needed, held 4.5 s | Momo stands and trots left. Yui walks after her; Haru turns his head to follow. | Lateral pan left, leading Momo. | None: no target object (Momo is the subject). |
| 3 | 11.5–17 s | 26 Haru: あ、もうふの上にいる。 | もうふ = blanket, 上(うえ) = on | 3.8 s needed, held 4.5 s | Momo hops onto the blanket, circles, settles. Haru points at her. | Camera settles on the blanket, gentle push-in. | Blanket outlined in light blue (#8ED8FF) while もうふ / blanket is emphasised. |
| 4 | 17–23 s | 27 Yui: ハルさん、もうふの下をみてください。 | 下(した) = under, みて = look | 5.2 s needed, held 5.5 s | Yui crouches and points at the corner of the blanket; a wallet corner peeks out. Haru looks where she points. | Hold, slight reframe toward the blanket corner. | Blanket outlined again during もうふ; Yui's point and gaze lead to the corner. |
| 5 | 23–28 s | 28 Haru: あっ、さいふだ！ | さいふ = wallet | 3.0 s needed, held 4 s | Haru grips and lifts the blanket; Momo hops off, surprised; the wallet is revealed. Haru: surprised, then happy. | Push-in on the wallet. | Wallet outlined during さいふ / wallet. |
| 6 | 28–33 s | 29 Haru: もうふの下にありました！ | 下 = under, もうふ = blanket | 4.2 s needed, held 4.5 s | Haru stands holding the wallet up; Yui and Momo happy. | Pull back to a three-shot. | Wallet outlined in Haru's hand, tracking it as he raises it. |

## Technical notes
- New rig features needed: crouch, walk cycle (humans), standing/trotting cat, prop attachment to hands, a set in the approved style (floor, wall, window, blanket, wallet), a 2D camera (pan, push-in, pull-back) and screen-space captions with furigana and keyword emphasis.
- Lip sync in the first preview uses estimated mouth shapes from the kana (one vowel shape per mora). It will be replaced by VOICEVOX timing for the kana lines once the voice pipeline reads the kana draft; this is draft speech, not the final voice.
- Render a 960x540 preview first. Check captions on a phone at normal speed.

## Acceptance (Gate D)
Owner checks: captions readable and held long enough; movement purposeful with no static staging; camera helps rather than distracts; highlights only on the object the word refers to. Fluent Japanese review and final approval remain separate gates.

## First preview (implementation notes)
Composition `CatClueSequence` (engine/src/sequence), 33.5 s. Render a preview from engine/ with `npx remotion render src/index.ts CatClueSequence ../out/cat-clue-preview-540p.mp4 --scale=0.5`. It is silent, and lip sync is estimated from the kana at 0.13 s per mora.

Changes from the plan above, for the owner to accept or reject at Gate D:
- Shot 3: Haru points at Momo from beside the blanket (x −250) rather than walking right up to it, so Yui has room in shot 4.
- Shot 4: Yui walks behind Haru to the blanket's right edge, crouches and points at the wallet corner from close range. At the start of shot 5 she stands and steps back while Haru moves in, so the two briefly cross.
- Shot 6: the outline goes on the blanket during もうふ, not on the wallet. The line names the blanket and 下, and outlining the wallet while もうふ is emphasised would pair the word with the wrong object. The wallet is outlined in shot 5, during さいふ.
- Highlights start at the estimated time each word is spoken and fade out with the caption.

Checks: `tests/catClue.test.ts` confirms that the captions match the kana draft, follow the kanji policy and pass caption QA with no errors or reading-time warnings. It also confirms that highlights start inside the speech window, and it validates every fifth frame's SVG.

## Gate D status
Gate D was approved by the owner on 2026-12-09, in the Claude Code session, for the silent 960x540 preview of `CatClueSequence` at commit 8281b61. The owner accepted all three changes listed above: the blanket is outlined in shot 6, Yui and Haru cross in shots 4 and 5, and the DRAFT note stays on review previews only and is removed from final renders. This is creative approval of motion and pacing only.

What remains open:
- A quick re-check of the voiced version once VOICEVOX timing replaces the estimated lip sync.
- Native or fluent Japanese review of the script and audio.
- Owner approval before publication.

## Voiced preview
The draft VOICEVOX voices (see voices/README.md) are rendered with `--props` built from the cat-clue timing.json. Lip sync comes from the synthesis query's vowel timings, and each keyword highlight starts on the first mora of its word. Caption windows are unchanged, and every line fits inside its caption (checked by `CAT_CLUE_TIMING=… tests/catClue.test.ts`). Measured speech onsets in the local render were 2.7, 7.5, 12.9, 18.5, 24.7 and 29.3 s, against planned starts of 2.6, 7.4, 12.8, 18.4, 24.6 and 29.2 s. CI generates the same voices and uploads the `cat-clue-voiced-preview` artifact. This version is waiting for the owner's quick voiced re-check.

### Voiced preview v2 (owner feedback 2026-12-09)
The owner found Haru's voice too deep to imitate and asked for clearer pacing and word spacing. Changes:
- Haru now uses speaker 11 (玄野武宏).
- Speech runs at 0.85 speed, with a 0.25 s gap between word groups. Measured gaps between groups are about 0.3–0.5 s.
- Line 27 now ends at 23.2 s instead of 22.7 s (3.9 s of speech), so it stays readable after Yui finishes speaking. All other timing is unchanged.
A Haru voice audition (speakers 13, 11, 21 and 12, saying lines 24 and 26) was sent to the owner.

Owner decision on 2026-12-09, in the Claude Code session: "Go with your recommendations". This means:
- Haru's draft voice is speaker 11 (玄野武宏).
- The pause of about 1 s after あっ、 in line 28 stays.
- The v2 voiced preview (commit 4bef369) is accepted as the voiced re-check of Gate D.

Still open: confirming the VOICEVOX licence terms and credit wording for the voices, native or fluent Japanese review of the script and audio, and owner approval before publication.
