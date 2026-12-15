# Lessons from Episodes 1 and 2

What worked, what the owner corrected, and the technical traps found while making Episodes 1 and 2. Read this with docs/LEARNING-VISUAL-DIRECTION.md before starting an episode. Owner decisions are dated; the rules they set are also recorded in the doc named.

## Episode workflow that worked (Episode 2: script to approved Shorts in one day)
From Episode 3 the owner reviews at three points only (PRODUCTION-PIPELINE.md, "Streamlined gates"): script + voices, full draft, release package. The steps below still happen; only the review stops between them are fewer.

1. Brief and kana-first script with target words (episodes/00N-*/BRIEF.md, dialogue.kana-draft.json), review sheet. Gate A.
2. Voices with voices/cast.json; one review MP3 of every line in order. Lines the engine misreads get a `tts` text (Episode 2: 二百円 read ni/hyaku, ふくろは いりますか read fukuro hairimasuka, なにか いますよ read nani kaimasu). Gate B.
3. Set and props as a stills sheet (scripts/store-sheet.ts) before any animation. Gate C.
4. SHOT-PLAN.md (per line: learning target, caption hold, action, camera, highlight), then a 30–35 s sequence with audio, loudness-normalised. Gate D. Expect several rounds; send a stills sheet of the changed moments with each round.
5. Build the rest from the approved sequence, then the recap, then a full-length check sheet of 9 frames before rendering.
6. Final render with `final: true` (it refuses to render without voices, recap voices, SFX and music), then `scripts/loudness.py`.
7. Publish copy (PUBLISH.md), thumbnail, Shorts. Each needs the owner's yes before posting.

Habits: commit and push after each approved step; record every render (file, commit, length, LUFS) and every approval in PROJECT-STATUS.md; never record an approval the owner did not give.

## Owner feedback that became rules
- **Real names for foods** (2026-12-09): おにぎり is "onigiri" in English captions, cards, recap and titles, never "rice ball". (LEARNING-VISUAL-DIRECTION.md)
- **More Japanese feel, more drama** (2026-12-09, Episode 2 first preview): manga marks (!, ?, sweat, sparkles, hearts), katakana sound words near their source (ウィーン, ピンポーン, ピッ, ゴソゴソ, ニャー, ゴロゴロ), an episode title banner at the start, focus lines on big reactions. Reusable in src/fx/manga.ts.
- **Picture card for words kept in Japanese** (2026-12-09): when a word with no English translation is first spoken (onigiri), a card with a large, instantly recognisable drawing pops up in the corner. First drawing was too small and vague; the approved one is a big classic onigiri with nori. About 3 s on screen ("doesn't need to stay up so long").
- **Props must read as real objects** (2026-12-09): Haru's bag was a handbag floating at chest height; it is now a cross-body messenger bag at the hip with a diagonal strap. Momo must peek out of the bag (drawn between the bag's back and front layers, clipped to the opening, flap hinged open), never float over a face.
- **Staging checks**: a pointing arm must point at the thing (pick the arm on the target's side); a held object must not cover the face; characters must not overlap at a prop; a lean goes toward what the character looks at; marks and sound words must not cover faces or each other or leave the frame.
- **Thumbnail text is about the whole video** (2026-12-09): "GOING SHOPPING!", not a phrase from the script ("HOW MUCH IS IT?" was rejected). The title carries the phrase, so the two don't repeat. Keep heads uncut and text off faces. (CHANNEL.md)
- **Shorts** (Episode 1 and 2 approved): five parts covering the whole story in order, English-only hooks, same layout. (CHANNEL.md)
- **Konbini look**: typical Japanese konbini features and a street outside, but original branding (no real chain's name, logo or stripe pattern).

## Technical traps
- Keyword `reading`s must be a contiguous piece of the line's reading, so write them without spaces when the caption has none (`'さんじさんじゅうごふん'`).
- Check the pitch accent, not only the reading: あめ came out with the accent of 飴 (candy) instead of 雨 (rain); sending 雨 as `tts` fixed it (Episode 4). The `kana` field marks the accent with '.
- Minute readings (三十五分, 四十分) came out choppy from kana; sending the kanji as `tts` fixed them (Episode 3). Check the engine's `kana` field for よじ, いちじ, ～ふん/ぷん.
- Caption keywords must match the caption text exactly, spaces included (`'もう 一つ'`, not `'もう一つ'`); caption QA fails otherwise. Run `npm test` before every full render.
- build_episode.py drops caption word spaces before synthesis, except after sentence punctuation.
- Camera framing: keep the camera inside the set bounds (tested); pick the outside camera so the set edge never shows.
- Render with `--browser-executable` pointing at the pre-installed headless shell in cloud sessions; full 1080p Episode 2 (6420 frames) takes several minutes at `--concurrency=4`.
- Remotion masters come out around −25 to −29 LUFS; always run scripts/loudness.py on upload files.
- ffmpeg `hstack` needs equal heights: scale the inputs first.
- Node tests cannot import `.tsx` files with `--experimental-strip-types`; keep test-facing logic in `.ts`.
- Treat new on-screen Japanese (sound words, banners, card labels, thumbnail words, description romaji) like script text: it needs fluent review.

## Episode 3 no-gate test (2026-12-10)
The owner asked for Episode 3 to be built start to finish without review stops, as a test. Reusing the room, rigs, recap kit, Shorts layout and fx made it possible in one pass: script, voices, 103 s story, recap, master, thumbnail, five Shorts and copy. The self-checks that caught real problems were the tests (camera left the set at 92 s), the still sheets (a book over Haru's face, characters crowding at the door, a sound word over a face, long recap words wrapping) and the thumbnail check (a cut head). Fluent review and owner approval were skipped by design and are still required before posting.

## Episode 4 (2026-12-10)
Built the same way, start to finish. Staging lessons from the still sheets: plan who stands where for the whole episode before keying (Yui on the window side and Momo's corner off screen made every later move clean; a first layout had the characters walking through each other twice); keep the thing being asked about visible (Haru stood in front of the chair while Yui asked about it); a prop hanging from a hand must clear the floor; make the hidden reveal big enough to read (Momo was too small in the umbrella at first).

## Episode 5 (2026-12-13)
Built straight through with two sets (room, then a white-fade cut to a new clinic set) and a third character. Lessons:
- **Near arm.** A character facing screen right (turn > 0) shows their *left* arm; facing left, their right. Gestures and hand-overs go on the near arm, or the hand vanishes behind the body (Haru's hand on his head was invisible at first).
- **Spacing.** Two people talking face to face need about 380 px between them (Yui at 250 px stood inside Haru); step in only for a touch, then step back. A rolling chair stops short of the patient's face (her head hid his at 640; 710 works).
- **White on white.** A white prop on a white part of a character disappears (cream on Momo's white muzzle). Give it a rim colour and move it onto a coloured area.
- **Caption holds.** Plan holds with the test's own rule (`…` counts as a character); rounding to the exact minimum fails by a float, so add 0.1 s.
- **Scenes.** With two sets, keep each scene's camera keys separate, check the camera against each set's bounds, and keep cues and Shorts off the cut.
- **Owner feedback on the final (2026-12-13):** seated feet must sit under the shins (`plantFeet`), and Haru's bag looked huge and out of place at home. Only give a character a prop where the story needs it, and check its size beside the character.

## Episodes 6-9 (2026-12-15)
Owner's plan, built straight through one at a time. Lessons:
- **Plan the cue times from the voice first** (scratch helper: cue start = previous end + action gap, end from the hold rule plus 0.1 s), then key the action to those times. It saved retiming.
- **Floor props and the chair.** Haru's desk chair stands at x 760; a cat or box next to it reads as hidden behind its legs. Keep floor action left of about 600 in Haru's room.
- **Things held up face the viewer.** `holdUp` on Yui's near arm (facing left) still lands behind her; reach to a point in front of her face instead.
- **A cat in a box:** the cat's y offset must lift her head above the rim at full rise (-70 for a 120 px box); check rise values on a still before keying them.
- **Size a new set to the characters first.** Episode 7's first counter top was too high and hid Yui; at about 537 px tall, hips sit near y −118 and shoulders near −298, so a counter top near −180 works. Hang menus and shelves low enough to stay in the camera at the usual zoom.
- **Hand-to-mouth targets are in body space.** Point chopsticks at the mouth (about [x + 80, −395] for Haru facing right), not at the head's centre, or they land on top of his head.
- **Head turns toward Momo:** check the sign on a still; a turn that looks right for one facing can turn the face away for the other.
- **Flash Shorts:** when a clip's payoff is its first line, delay the flash into the line (`flashDelay`) so the flash and the opening are not the same second twice.
- **Counting in one line.** The caption hold rule (speech end + 1.2 s, next voice 0.6 s after its cue starts) leaves about 2 s between two speakers' lines, so a countdown split between Haru and Yui stalls halfway. Give the whole count to one speaker.
- **VOICEVOX misreads は in number lists** (はち came out as the particle わ + ち): check every list of numbers with the accent endpoint and use the `kana` field.
- **Long keyword runs don't wrap.** A highlighted keyword is one unbreakable unit in the caption; in the 1080-wide Shorts caption a long one (あけまして おめでとうございます) overflowed. Keep highlighted phrases short and use kana-first word spaces.
- **Episode 2's street:** the left half (x −1000..−200) is bicycles and the vending machine; characters standing there read as tangled in the bikes. Stage on the right of the door.
- **True peak after AAC:** at large make-up gains (+13 dB) the limiter's -1.4 dBFS ceiling can still come out near -0.3 dBTP after encoding. scripts/loudness.py now lowers the ceiling and redoes the file when the result is above -1 dBTP.
