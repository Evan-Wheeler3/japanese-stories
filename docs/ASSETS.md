# Reusable assets

Owner decision 2026-12-09: assets are shared across videos. Build each new episode from what is here first, and add anything new so the next episode can use it too. Everything is original (drawn in code or synthesised), so it can be reused on the monetised channel without licences, except the VOICEVOX voices, which need the credit block in every description (voices/LICENSING.md).

Binaries (audio, music, renders) are not in Git: each has a script that regenerates it. Paths below are under engine/ unless they start with a top-level folder.

## Characters (src/rig/)
| Asset | Where | Notes |
|---|---|---|
| Haru, Yui, the doctor | `drawHuman('haru' \| 'yui' \| 'doctor', HumanOptions)` in body.ts | turn, headTurn, headTilt, lean, crouch, walk, expr (`neutral`, `happy`, `surprised`, `worried`), mouth shapes, blink, bob, `pocketOut`, `apron` (shop uniform colour), `held` items per hand, `plantFeet` (seated shoes under the shins; use it in new episodes, off by default for the published ones), `scarf` (colour; a wrapped scarf with a hanging end, Episode 6 on). Arms: `arm(upper, fore, swing, foreSwing, hand)` and `POSES` in src/sequence/catClue.ts; `solveReach` aims a hand at a point; `handPosition` finds it. |
| The doctor (Episode 5) | `LOOK.doctor` / `PALETTE.doctor` in style.ts | Third human: `neat` hair with a bun, round glasses (`LOOK.glasses`), knee-length white coat with lapels, teal top, pocket pen and stethoscope (`detail: 'coat'`). Speaker `Doctor` in captions (teal tag). Sits in her rolling chair (`sit: 1`). |
| Momo the cat | `drawCat(CatOptions)` in cat.ts | sit or stand, walk cycle, turn, headTurn, expr, blink, `carry`. |
| Look rules | docs/CHARACTER-STYLE.md | Sheets: `node --experimental-strip-types scripts/character-sheets.ts`. |

## Sets
| Set | Where | Contents |
|---|---|---|
| Haru's room (Episode 1) | src/rig/set.ts | room, door (opens), doorbell, `contactShadow`. Props in props.ts: desk, chair (back/front layers), blanket (lift, fold), wallet, keys, phone, notebook, pen, tissues, sock, bag (open, tip). |
| Konbini, inside and street (Episode 2) | src/rig/store.ts | `drawStoreExterior(doorOpen)` (automatic doors, vending machine, bikes, pole), `drawStore(chime)`, onigiri shelf (`drawShelf(taken, from)`), drinks fridge (`drawFridge(open, teaTaken)`), counter back/front layers, register (`drawRegister(total, beep)`), onigiri, tea, price tag, coin, shop bag. Original branding only: no real chain's name, logo or stripes. Stills: `scripts/store-sheet.ts`. |
| Presents (Episode 6) | src/rig/gifts.ts: `giftBoxParts(wrapped)` (back/front layers so Momo can sit inside), `drawGiftLid`, `drawGiftBox`, `drawBall(r, spin)`, `drawParcel`, `drawScarfHanging`, `SCARF`, `drawPaperBag`, `drawTree(twinkle)` | Original, no text. Clip Momo at the box rim like the bag. |
| Ramen counter (Episode 7) | src/rig/ramen.ts: `drawRamenShop(sway, steam, t)` (plain noren with a circle, back counter, bowls shelf, stove and pot, picture-only menu, lanterns; `RAMEN_BOUNDS`, `RAMEN` positions), `drawRamenCounter` (top at y −180, sized to the 537-tall characters), `drawRamenStool(x)`, `drawRamenBowl(eaten, steam, t)`, `drawWaterGlass`, `drawChopsticks(noodles)`, `drawFishPlate(eaten)` | Original, no text or logos. Seat characters at the stools (x 380, 760); Yui behind the counter. |
| New Year's Eve (Episode 8) | src/rig/newyear.ts: `drawNightWindow(t, bursts, glow)` (pass to `drawRoom` as its window content: night sky, moon, twinkling stars, roofs with lit windows, firework bursts), `drawFirework(age, color, r)`, `FIREWORK_COLORS`, `WINDOW`. props.ts `drawClock(hour, minute, r, second?)`: the optional red second hand (Episode 8's countdown). | Original, no text. ep8.ts `countTimes` shows how to time on-screen numbers from the voice's morae. |
| Winter (Episode 9) | src/rig/winter.ts: `drawWinterSky()`, `drawSnowGround(cover)`, `drawSnowfall(t, amount)` (seeded flakes over STREET), `drawPawPrint`, `drawCocoa(t)` (can with steam, no text), `drawSnowCap()` and `drawCatScarf(t)` (draw at a sitting Momo's feet). Layered over Episode 2's unchanged `drawStoreExterior`. | Original, no text. Keep street action right of the door (x 300); the bikes and vending machine fill x −1000..−200. |
| Haru's cross-body bag | `shoulderBagParts(flapOpen)` / `drawShoulderBag` in props.ts; `drawHaruWithBag(actor, held, wiggle, momo, bagHl, cat, bagScale)` and `bagPoint` in src/rig/haruBag.ts | Back layer, contents (clip them, e.g. Momo), front layer; the flap hinges open. haruBag.ts draws Haru wearing it with the strap, Momo peeking and the bag outline (Episodes 2 and 3). |
| Clock and tickets (Episode 3) | `drawClock(hour, minute, r)`, `drawTickets()` in props.ts; `ROOM_CLOCK` in set.ts | Any time on a clock face (room clock, recap pictures, time cards, thumbnail). Tickets have no text. |
| Umbrellas and stand (Episode 4) | `drawUmbrella('closed' \| 'open', color, openness)`, `umbrellaBowlParts(color)` (open, upside down on the floor, two layers so Momo can sit inside), `drawUmbrellaStand(umbrellas)`, `UMBRELLA` colours (Haru blue, Yui pink) in props.ts | Closed umbrellas hang from the grip (held, or in the stand); rotate 160° to hold one up. |
| Clinic exam room (Episode 5) | src/rig/clinic.ts | `drawClinic(curtain)` (door, window with blinds, ring-only eye chart, stethoscope sign, curtain rail), `drawExamBed`, `drawStool` (seat at `SEAT_Y`), `drawDoctorChair('back' \| 'front', x)` (rolls), `drawClinicDesk` (blank monitor), `drawMedicineShelf`; props `drawThermometer(beep)`, `drawPenLight(on)`, `drawMedicineBag`, `drawCake(scale)`, `drawCream` and `creamOnNose()` (a cat `carry` item). No red cross anywhere (protected emblem). |
| Rain (Episode 4) | `drawRainWindow(t, amount)` passed to `drawRoom(inWindow)` in set.ts; `WINDOW` | Grey sky, clouds and falling streaks on the window glass, under the curtains. Sound: `sfx/rain.wav`. |

## Learning layer
| Asset | Where | Notes |
|---|---|---|
| Captions | `Caption` in src/sequence/Captions.tsx | kana-first, furigana, keyword underline in Japanese and English. QA: src/captionQA.ts (`auditCaptions`), docs/CAPTION-QA.md. |
| Object highlight | `outlined(nodes, strength)` + `highlightFilter()` in props.ts | Light-blue outline timed with `highlight(t, target, voice, cues)` / `wordTime` (catClue.ts) from the voice morae. |
| Caption hold rule | episode files (`cue(...)` helpers) | 0.6 s lead; hold = max(3 s, speech + 1.8 s, reading time), rounded up to 0.5 s. |
| Recap (cards, say-it phrases, quiz) | src/episode/Recap.tsx (`RecapKit`), recap.ts / recap2.ts | A new episode adds `recapN.ts` (WORDS, PHRASE_IDS, QUIZ, illustrations) and a `recap.kana-draft.json`. |
| Staging helpers | src/sequence/staging.ts | `armTrack` (keyed arm poses incl. pocket, bow, wave, palm), `doorDepth` (enter/exit through the door), `mouthFor` (lip sync from cues), `walkPhase`, `osc`. Use these instead of copying an episode's helpers. |
| Manga "Japanese feel" | src/fx/manga.ts | `exclaim`, `questions`, `sweat`, `sparkles`, `hearts` (world space); `soundWord` (katakana onomatopoeia), `focusLines`, `titleBanner`, `wordCard` with an `icon` of `'onigiri'`, `{clock: [h, m]}` (time cards, Episode 3) or `{node}` (any drawing; Episode 4 uses `positionIcon('on' | 'under')` for 上 and 下) (screen space). New sound words or card words are new on-screen Japanese: fluent review. |

## Sound
| Asset | Script | Notes |
|---|---|---|
| Voices | voices/build_episode.py + voices/cast.json | VOICEVOX (Docker, port 50021). Approved settings: Haru speaker 11 at 0.9 speed, intonation 1.6, no gaps; Yui speaker 2 with `--speed 0.85 --phrase-gap 0.25`. Doctor: speaker 16 (九州そら), a draft choice whose licence is not yet verified. A line can carry a `tts` text when the kana reading parses badly, or a `kana` text (AquesTalk notation, e.g. ドオイタシマ'シテ) to set the pitch accent exactly (Episode 6 on). `voices/review_pack.py <dir> <N> <title>` writes REVIEW-SHEET.md and out/epN/epN-voices-review.mp3. Do not run build_episode.py with `--ids` to fix one line: it rewrites timing.json with only that line. |
| Effects | `python3 scripts/make-sfx.py` | doorbell, door-open, store-chime, auto-door, register-beep, coins, thermometer (ピピッ, Episode 5), rustle (bag wriggle, Episode 5), twinkle (a present opening, Episode 6), simmer (a soft seeded pot bubble, Episode 7), firework (a soft distant boom and crackle, Episode 8), rain (a 12 s loop with soft ends; Episode 4 loops it under the story with `RAIN.volume`) (public/sfx/). |
| Music | `scripts/make-music.py` (piano, Episode 1), `scripts/make-music-ep2.py` (konbini pluck tune, yo pentatonic) | Both original; ducked under speech by the `MUSIC` rule in src/episode/mix.ts. A new episode can reuse either track or add a new script. |
| Loudness | `python3 scripts/loudness.py in.mp4 out.mp4` | Every upload file: about −16 LUFS, true peak under −1 dBTP. |

## Packaging
| Asset | Where |
|---|---|
| Shorts | src/shorts/Short.tsx (shared layout) + `epNShorts.ts` (five clips, hooks, crop that follows the characters); register `EpNShort` in Root.tsx; tests in tests/shorts.test.ts. From Episode 6 the flash format (owner, 2026-12-15): src/shorts/kit.ts `flashShort(cues, id, firstLine, to, payoffLine, poster, hook)` and `makeCrop`, checked by tests/shortsFlash.ts. |
| Thumbnails | v2 (2026-12-13, proposed): scripts/thumbnail-v2.ts, variants per episode (2, 4, 5, 6 on) for Test & compare. v1: scripts/channel-art.ts (Episode 1, channel art), scripts/thumbnail-ep2.ts … thumbnail-ep4.ts (an episode frame plus text and one big icon). |
| Publish copy | episodes/00N-*/PUBLISH.md (template: Episode 2's), formulas in docs/CHANNEL.md. |
| CI | .github/workflows/cloud-render.yml: tests, voices, masters and Shorts as artifacts (Episode 1 in `preview`, Episodes 2–5 in `episode2` … `episode5`; Episodes 6 on in the `episodes` matrix job: add one `include` line per episode). |
| Check sheets | `node --experimental-strip-types scripts/stills.ts <ep3> <out.png> <t1,t2,...> [timing.json]` tiles frames straight from an episode's frameSvg, without Remotion; use it for every staging round. `scripts/recap-sheet.ts recapN <out.png>` does the same for a recap's word pictures. |

## When a shared asset changes
Shared code also draws the published episodes. Keep changes backward compatible (new options with defaults that keep the old look), run `npm test` and tests/shorts.test.ts, and compare a still of Episode 1 and Episode 2 before and after.
