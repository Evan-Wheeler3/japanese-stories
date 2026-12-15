# Episode 8: あけまして おめでとう / Happy New Year!

From the owner's Episodes 6-9 plan (2026-12-15): "countdown at home. よいおとしを, ことしも よろしく." Planned for Thu 2026-12-31, noon Central. Built straight through like Episodes 5-7. Nothing here has had fluent review yet.

## Story
New Year's Eve, late at night in Haru's room; Momo is asleep on her cushion. Yui drops by: "Good evening!" It's almost twelve o'clock (the clock on the shelf says 11:59 and keeps real time to midnight). "This year is almost over." They wish each other よいおとしを. Where's Momo? Sleeping.

Then the countdown: Yui counts from ten to one, each number popping up big with its reading, while the clock's second hand sweeps to 12. Midnight: fireworks in the window (ドーン), and Momo wakes with a hop. あけまして おめでとう! The fireworks are pretty. Haru and Yui bow: ことしも よろしく おねがいします / こちらこそ. Momo walks over; "You too, Momo!" And she falls asleep again.

## Learning targets (A1)
- **New words (12):** こんばんは, もうすぐ, じゅうにじ, ことし, おわり, よいおとしを, ねています, あけまして おめでとう, はなび, きれい, よろしく おねがいします, こちらこそ.
- **Patterns (3):** よいおとしを！ / あけまして おめでとう（ございます）！ / ことしも よろしく おねがいします。
- **Also heard:** the numbers じゅう … いち (Episode 3 has じ for o'clock), カウントダウン, また, ねました.
- **Review:** モモちゃん, ハルさん / ユイさん, きれい.
- **Kanji:** none.
- **Spacing:** line 12 is written あけまして おめでとう ございます (word spaces, kana-first) so the caption wraps cleanly in the Shorts.

## Production notes
New shared assets (engine/src/rig/newyear.ts): the night sky for Haru's window (moon, twinkling stars, roofs with lit windows) and firework bursts, drawn into drawRoom's window slot. drawClock gets an optional red second hand (backward compatible; Episodes 1-4 frame hashes unchanged). The desk and chair are left out of this episode so the two can stand side by side under the window. A soft blue night tint over the room. Momo sleeps on a purple cushion. Yui wears the scarf from Episode 6. New sound effect firework.wav (make-sfx.py, seeded, gentle).

The countdown numbers are timed from the voice's morae (ep8.ts countTimes); the clock keeps real time, so its second hand matches each number (tested).

Voices: Haru (玄野武宏) and Yui (四国めたん) only, approved settings (voices/cast.json). No new voices. The countdown is one line by Yui (two speakers would leave a 2 s gap at the hand-over because of the caption hold rule).

## Pitch-accent choices (please check)
The engine's default accents were overridden with the `kana` field where they looked wrong:
- Line 10 (the count): the engine read はち as the particle わ + ち. Written as ジュ'ウ、キュ'ウ、ハ'チ、ナ'ナ、ロク'、ゴ'、ヨ'ン、サ'ン、ニ'、イ'チ.
- よいおとしを (lines 5, 6, recap 806): ヨ'イ/オトシオ' (おとし heiban); the engine had オトシ'オ.
- じゅうにじ (line 3, recap 803): ジュウニ'ジ; the engine had ジュ'ウニジ.
- ことしも よろしく おねがいします (lines 14-16, recap 811): ことしも heiban, おねがいします as one phrase (オネガイシマ'ス); the engine split おねがい/します and read ことしも as コト'シモ.
- ねています (line 8, recap 807): ネ'テイマス as one phrase.

## Questions for the fluent reviewer
1. Line 4 はい。ことしも もう おわりですね。: natural for "this year is almost over"?
2. Line 7 モモちゃんは？ for "Where's Momo?": natural?
3. Line 8 ねています。 / line 17 また ねました。: natural for a cat asleep / fallen asleep again?
4. Line 10: is a countdown said like this (じゅう、きゅう … いち)? きゅう vs く, よん vs し, なな vs しち.
5. Line 11 (Haru, casual) あけまして おめでとう！ and line 12 (Yui, polite) …ございます！ between friends: fine?
6. Line 14 ユイさん、ことしも よろしく おねがいします。 / 15 こちらこそ、よろしく おねがいします。: natural; the English "let's have a good year together" / "Same here!" fine?
7. Line 16 モモちゃんも、ことしも よろしく！ (to the cat): natural?
8. On-screen sound words スースー (sleeping), ドーン (fireworks), ピョン (hop); the title あけまして おめでとう.
