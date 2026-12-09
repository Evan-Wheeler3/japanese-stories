# Character style brief

Owner direction, 2026-12-09: better character design and animation, closer to the simple, friendly clarity of Japarrot. Designs stay original: no copying Japarrot characters, proportions, faces, palettes or layouts that are distinctive to that channel.

## Goals
- Flat colour shapes, rounded and friendly, readable at phone size and 960x540.
- Big heads and faces. The face carries most of the acting: eyes, brows and mouth must read clearly in a medium shot.
- Distinct silhouettes for each character (hair shape, height, body shape, colour).
- Simple hands that can hold props, point and wave.
- Plain, uncluttered backgrounds so captions and highlighted objects stand out.
- Rigs built for movement: separate head, torso, upper arm, forearm, hand, legs; facial parts swappable per expression.

## Mockup round 1
Generator: `design/character-mockups/generate.mjs` renders five style directions (A–E) for Haru, Yui and Momo, each with a lineup and an expression set (neutral, happy, surprised, worried). Images are written to `out/character-mockups/` and are not committed.

Round 1 result (2026-12-09): owner chose option C bodies with option D heads.

## Mockup round 2
The same generator adds three hybrid variants that differ only in outlines: F1 heads outlined, F2 no outlines, F3 everything outlined (`round2.png`, `option-f1..f3.png`).

Round 2 result (2026-12-09): owner chose F2 (no outlines). Owner fixes: blush must sit inside the face (now clamped to the head outline and inside Yui's side hair); replace Haru's single stick-up hair (default now small soft spikes; alternatives on `haru-hair.png`).

Status: awaiting owner confirmation of Haru's hair, then turnarounds, hand set and mouth shapes for Gate C. Mixing parts of options (e.g. one option's proportions with another's faces) is allowed. After a choice: turnaround (front, three-quarter, side), hand set, mouth shapes A/I/U/E/O/closed, then Gate C approval of stills before any animation.
