// Thumbnail format v2 (2026-12-13): made for the feed, after the first episodes' thumbnails reached about 2% CTR at best.
// What changes from v1 (a scene still with English words): big expressive characters cut out on a bold colour with manga
// burst lines, the episode's key Japanese phrase as the biggest text (so the image says "Japanese" at a glance), a short
// English line under it, and a "BEGINNER JAPANESE" badge (the niche signals level up front).
// Several variants per episode, for YouTube Studio's thumbnail "Test & compare".
// Run from engine/: node --experimental-strip-types scripts/thumbnail-v2.ts <episode> [variant...]
// Writes out/thumbs-v2/ep<N>-<variant>.png (1280x720). Uses the pre-installed Playwright Chromium.
import {mkdirSync} from 'node:fs';
import {createRequire} from 'node:module';
import {h, g, toSvg, type SvgNode} from '../src/rig/svg.ts';
import {drawHuman, solveReach, type Pose} from '../src/rig/body.ts';
import {drawCat} from '../src/rig/cat.ts';
import {drawUmbrella, umbrellaBowlParts, UMBRELLA} from '../src/rig/props.ts';
import {drawOnigiri, drawTea} from '../src/rig/store.ts';
import {drawCake, creamOnNose} from '../src/rig/clinic.ts';
import {giftBoxParts, drawGiftBox, drawBall, SCARF} from '../src/rig/gifts.ts';
import {drawRamenBowl, drawFishPlate} from '../src/rig/ramen.ts';
import {drawFirework, FIREWORK_COLORS} from '../src/rig/newyear.ts';
import {drawClock} from '../src/rig/props.ts';
import {drawCocoa, drawCatScarf, drawSnowCap} from '../src/rig/winter.ts';
import {FX_FONT} from '../src/fx/manga.ts';

type Actor = {node: SvgNode; x: number; y: number; s: number};
type Variant = {
  bg: [string, string];            // burst colours, centre and edge
  actors: Actor[];                 // drawn in a 1280x720 frame (actors' feet at x,y; s = scale)
  jp: string;                      // the big Japanese phrase
  en: string;                      // short English line under it
  textX: number;                   // left edge of the text block
  badge?: string;
  /** 'en': the owner's 2026-12-09 rule (big English text about the whole video, one small Japanese word) in the v2 look. */
  lead?: 'jp' | 'en';
};

const SHOCK: Pose = {left: {upper: 40, fore: 150, swing: 30, hand: 'open'}, right: {upper: 40, fore: 150, swing: 30, hand: 'open'}};
const POINT_R: Pose = {left: {upper: 10, fore: 8}, right: {upper: 80, fore: 80, swing: 60, hand: 'point'}};
const CHEER: Pose = {left: {upper: 150, fore: 170, hand: 'fist'}, right: {upper: 20, fore: 10}};
const ASK: Pose = {left: {upper: 10, fore: 8}, right: {upper: 30, fore: 100, swing: 40, hand: 'open'}};

const haru = (o = {}) => drawHuman('haru', o);
const yui = (o = {}) => drawHuman('yui', o);
const doctor = (o = {}) => drawHuman('doctor', o);
/** Haru with his near hand on his head (いたい) or his tummy (たべすぎ). */
const haruHolding = (target: [number, number], o: Record<string, unknown> = {}) => {
  const base = {turn: 15, expr: 'worried' as const, ...o};
  return drawHuman('haru', {...base, pose: {left: {...solveReach('haru', 'left', base, target), hand: 'open'}, right: {upper: 12, fore: 6}}});
};
/** A red "ouch" burst. */
const ouch = (): SvgNode => h('path', {d: 'M0,-40 L10,-12 L38,-16 L16,4 L30,30 L2,16 L-20,36 L-14,8 L-40,-4 L-12,-12 Z', fill: '#FF3B30'});
const momoCream = (): SvgNode => drawCat({pose: 'sit', expr: 'happy', turn: 20, carry: creamOnNose()});
const at = (a: Actor) => g([a.node], {transform: `translate(${a.x} ${a.y}) scale(${a.s})`});

/** Momo asleep in Haru's upside-down umbrella (Episode 4's reveal). */
function momoInUmbrella(): SvgNode {
  const bowl = umbrellaBowlParts(UMBRELLA.haru);
  return g([...bowl.back, g([drawCat({pose: 'sit', expr: 'happy', headTilt: 14})], {transform: 'translate(0 -52)'}), ...bowl.front]);
}

/** Momo in the open present box (Episode 6's joke). */
function momoInBox(): SvgNode {
  const p = giftBoxParts(false);
  return g([...p.back, g([drawCat({pose: 'sit', expr: 'happy', turn: 10})], {transform: 'translate(0 -60)'}), ...p.front]);
}

const fw = (c: number, r = 120) => drawFirework(0.5, FIREWORK_COLORS[c], r);
const sleepyMomo = () => drawCat({pose: 'sit', turn: 20, headTilt: 18, expr: 'neutral', blink: 1});
const SNOW = (): SvgNode => g(Array.from({length: 26}, (_, i) => h('circle', {cx: (i * 157) % 1260, cy: (i * 89) % 700, r: 8 + (i % 3) * 4, fill: '#FFFFFF', opacity: 0.9})));
const HUG: Pose = {left: {upper: 30, fore: 120, swing: 60, hand: 'fist'}, right: {upper: 30, fore: 120, swing: 60, hand: 'fist'}};
const EPISODES: Record<number, Record<string, Variant>> = {
  9: {
    // A: Japanese-led. Haru shivering in the snow; the title line.
    a: {bg: ['#BFE3FF', '#3F7BEA'], jp: 'さむい<br>ですね！', en: "It's cold!", textX: 640, badge: 'BEGINNER JAPANESE',
      actors: [{node: SNOW(), x: 0, y: 0, s: 1}, {node: haru({expr: 'worried', turn: 15, mouth: 'o', pose: HUG}), x: 300, y: 940, s: 1.45}]},
    // B: the joke. Momo snug in Yui's scarf, Yui shivering; the line.
    b: {bg: ['#FFD1D6', '#D93A48'], jp: 'わたしは<br>さむいです！', en: "But now I'm cold!", textX: 640, badge: 'BEGINNER JAPANESE',
      actors: [{node: SNOW(), x: 0, y: 0, s: 1}, {node: yui({expr: 'worried', turn: 20, mouth: 'o', pose: HUG}), x: 200, y: 930, s: 1.35},
               {node: g([drawCat({pose: 'sit', expr: 'happy', turn: 20}), drawCatScarf(0)]), x: 470, y: 700, s: 1.5}]},
    // C: English-led (owner rule 2026-12-09), same look: warm cocoa.
    c: {bg: ['#BFE3FF', '#3F7BEA'], lead: 'en', jp: 'あたたかい', en: 'COLD DAY,<br>WARM DRINK!', textX: 620, badge: 'BEGINNER JAPANESE',
      actors: [{node: SNOW(), x: 0, y: 0, s: 1}, {node: haru({expr: 'happy', turn: 15, mouth: 'a', pose: CHEER}), x: 280, y: 940, s: 1.45},
               {node: drawCocoa(0.4), x: 500, y: 560, s: 2.6}]},
  },
  8: {
    // A: Japanese-led. Haru and Yui cheering under fireworks; the title greeting.
    a: {bg: ['#7A8CFF', '#2B2F8C'], jp: 'あけまして<br>おめでとう！', en: 'Happy New Year!', textX: 600, badge: 'BEGINNER JAPANESE',
      actors: [{node: fw(0, 130), x: 140, y: 200, s: 1}, {node: fw(1, 110), x: 470, y: 150, s: 1},
               {node: yui({expr: 'happy', turn: 20, scarf: SCARF.color, pose: CHEER, mouth: 'a'}), x: 130, y: 930, s: 1.3},
               {node: haru({expr: 'happy', turn: 15, mouth: 'a', pose: CHEER}), x: 380, y: 940, s: 1.45}]},
    // B: the joke. Momo asleep through the fireworks; the last line of the story.
    b: {bg: ['#B9A6FF', '#4A3A9C'], jp: 'また<br>ねました…', en: "She's asleep again...", textX: 620, badge: 'BEGINNER JAPANESE',
      actors: [{node: fw(2, 130), x: 160, y: 190, s: 1}, {node: fw(4, 100), x: 460, y: 140, s: 1}, {node: sleepyMomo(), x: 300, y: 690, s: 2.0}]},
    // C: English-led (owner rule 2026-12-09), same look; the countdown clock.
    c: {bg: ['#7A8CFF', '#2B2F8C'], lead: 'en', jp: 'じゅうにじ', en: 'ALMOST<br>MIDNIGHT!', textX: 620, badge: 'BEGINNER JAPANESE',
      actors: [{node: drawClock(11, 59.8, 150, 52), x: 200, y: 250, s: 1}, {node: fw(0, 110), x: 480, y: 170, s: 1},
               {node: haru({expr: 'surprised', pose: SHOCK, turn: 15, mouth: 'o'}), x: 330, y: 950, s: 1.4}]},
  },
  7: {
    // A: Japanese-led. Haru orders, a steaming bowl, Yui in her apron; the episode's pattern.
    a: {bg: ['#FFD27A', '#E0612B'], jp: 'ラーメンを<br>ください！', en: 'Ramen, please!', textX: 610, badge: 'BEGINNER JAPANESE',
      actors: [{node: yui({expr: 'happy', turn: 20, apron: '#2E3E6B', pose: CHEER, mouth: 'a'}), x: 120, y: 930, s: 1.3},
               {node: haru({expr: 'happy', pose: POINT_R, turn: 15, mouth: 'a'}), x: 330, y: 940, s: 1.45},
               {node: drawRamenBowl(0, 1, 0.4), x: 520, y: 700, s: 1.8}]},
    // B: the joke. Haru burns his tongue; the script line.
    b: {bg: ['#FFB3B3', '#D93A48'], jp: 'あつい！', en: "It's hot!", textX: 660, badge: 'BEGINNER JAPANESE',
      actors: [{node: haru({expr: 'surprised', pose: SHOCK, turn: 15, mouth: 'o'}), x: 300, y: 930, s: 1.45},
               {node: drawRamenBowl(0, 1, 0.4), x: 520, y: 700, s: 1.8}]},
    // C: English-led (owner rule 2026-12-09), same look; Momo and her fish.
    c: {bg: ['#FFD27A', '#E0612B'], lead: 'en', jp: 'ラーメン', en: 'ONE RAMEN,<br>PLEASE!', textX: 620, badge: 'BEGINNER JAPANESE',
      actors: [{node: haru({expr: 'happy', pose: ASK, turn: 15, mouth: 'a'}), x: 230, y: 930, s: 1.45},
               {node: drawRamenBowl(0, 1, 0.4), x: 90, y: 700, s: 1.6},
               {node: drawCat({pose: 'sit', expr: 'happy', turn: 20}), x: 500, y: 700, s: 1.25},
               {node: drawFishPlate(0), x: 450, y: 705, s: 1.5}]},
  },
  6: {
    // A: Japanese-led. Haru holds out the ball, Momo happy in the box instead; the title question.
    a: {bg: ['#FFB3B3', '#D93A48'], jp: 'なにが<br>ほしいですか？', en: 'What do you want?', textX: 600, badge: 'BEGINNER JAPANESE',
      actors: [{node: haru({expr: 'surprised', pose: ASK, turn: 15, mouth: 'o'}), x: 230, y: 930, s: 1.45},
               {node: momoInBox(), x: 470, y: 700, s: 1.35}, {node: drawBall(34), x: 90, y: 700, s: 1.6}]},
    // B: the joke as a line from the script.
    b: {bg: ['#FFE07A', '#F08A24'], jp: 'はこが<br>すきですね！', en: 'Momo likes the box!', textX: 610, badge: 'BEGINNER JAPANESE',
      actors: [{node: momoInBox(), x: 300, y: 690, s: 2.0}, {node: drawBall(34), x: 560, y: 690, s: 1.4}]},
    // C: English-led (owner rule 2026-12-09), same look.
    c: {bg: ['#FFB3B3', '#D93A48'], lead: 'en', jp: 'プレゼント', en: 'THE CAT<br>WANTS...?', textX: 620, badge: 'BEGINNER JAPANESE',
      actors: [{node: yui({expr: 'happy', turn: 20, scarf: SCARF.color, pose: CHEER}), x: 140, y: 920, s: 1.3},
               {node: drawGiftBox(), x: 300, y: 690, s: 1.1}, {node: momoInBox(), x: 470, y: 700, s: 1.3}]},
  },
  5: {
    // A: Japanese-led. Haru holding his aching head, the doctor's question the episode teaches.
    a: {bg: ['#8FF0E2', '#159A8C'], jp: 'どこが<br>いたいですか？', en: 'Where does it hurt?', textX: 600, badge: 'BEGINNER JAPANESE',
      actors: [{node: doctor({expr: 'happy', turn: 25, pose: ASK}), x: 140, y: 960, s: 1.25},
               {node: haruHolding([45, -515], {mouth: 'o'}), x: 380, y: 940, s: 1.45}, {node: ouch(), x: 520, y: 150, s: 1.6}]},
    // B: the joke. Haru holding his tummy, three cakes, Momo with cream on her nose.
    b: {bg: ['#FFC2D4', '#E0457B'], jp: 'たべすぎ！', en: 'You ate too much!', textX: 640, badge: 'BEGINNER JAPANESE',
      actors: [{node: haruHolding([40, -210], {mouth: 'o'}), x: 300, y: 930, s: 1.45},
               {node: drawCake(1), x: 70, y: 700, s: 1.3}, {node: drawCake(1), x: 95, y: 595, s: 1.3}, {node: drawCake(1), x: 120, y: 490, s: 1.3},
               {node: momoCream(), x: 520, y: 700, s: 1.25}]},
    // C: English-led (owner rule 2026-12-09), same look: whole-video hook in English, the key word in Japanese.
    c: {bg: ['#8FF0E2', '#159A8C'], lead: 'en', jp: 'びょういん', en: 'AT THE<br>DOCTOR!', textX: 620, badge: 'BEGINNER JAPANESE',
      actors: [{node: doctor({expr: 'happy', turn: 25, pose: ASK}), x: 140, y: 960, s: 1.25},
               {node: haruHolding([45, -515], {mouth: 'o'}), x: 380, y: 940, s: 1.45}, {node: ouch(), x: 520, y: 150, s: 1.6}]},
  },
  4: {
    // A: Japanese-led. Haru shocked, Momo asleep in his umbrella, the question the episode teaches.
    a: {bg: ['#5EC8FF', '#1F6FD1'], jp: 'かさは<br>ありますか？', en: 'Do you have an umbrella?', textX: 600, badge: 'BEGINNER JAPANESE',
      actors: [{node: haru({expr: 'surprised', pose: SHOCK, turn: 15, mouth: 'o'}), x: 300, y: 930, s: 1.45},
               {node: momoInUmbrella(), x: 115, y: 700, s: 1.15}]},
    // B: same picture, the problem as the hook. Japanese phrases are always script lines (already reviewed), never new text.
    b: {bg: ['#FFD95E', '#FF8A3D'], jp: 'かさが<br>ありません！', en: "My umbrella isn't here!", textX: 610, badge: 'BEGINNER JAPANESE',
      actors: [{node: haru({expr: 'worried', pose: SHOCK, turn: 15, mouth: 'o'}), x: 300, y: 930, s: 1.45},
               {node: momoInUmbrella(), x: 115, y: 700, s: 1.15}]},
    // C: two characters; Yui offers to share (the ending), warm colours.
    // D: English-led (owner rule 2026-12-09), same look: whole-video hook in English, the key word in Japanese.
    d: {bg: ['#5EC8FF', '#1F6FD1'], lead: 'en', jp: 'かさ', en: 'WHERE\'S MY<br>UMBRELLA?', textX: 590, badge: 'BEGINNER JAPANESE',
      actors: [{node: haru({expr: 'surprised', pose: SHOCK, turn: 15, mouth: 'o'}), x: 300, y: 930, s: 1.45},
               {node: momoInUmbrella(), x: 115, y: 700, s: 1.15}]},
    c: {bg: ['#FFB3C7', '#E0457B'], jp: 'いっしょに！', en: "Together!", textX: 650, badge: 'BEGINNER JAPANESE',
      actors: [{node: yui({expr: 'happy', pose: CHEER, turn: 20, mouth: 'a'}), x: 420, y: 900, s: 1.35},
               {node: haru({expr: 'surprised', turn: 20, mouth: 'o'}), x: 190, y: 930, s: 1.45},
               {node: drawUmbrella('open', UMBRELLA.yui), x: 470, y: 250, s: 0.95}]},
  },
  2: {
    a: {bg: ['#8EF0B0', '#1FAF6A'], jp: 'いくら<br>ですか？', en: 'How much is it?', textX: 640, badge: 'BEGINNER JAPANESE',
      actors: [{node: haru({expr: 'surprised', pose: ASK, turn: 15, mouth: 'o'}), x: 300, y: 930, s: 1.45},
               {node: drawOnigiri(), x: 520, y: 560, s: 2.2}, {node: drawTea(), x: 90, y: 640, s: 2.0}]},
    c: {bg: ['#8EF0B0', '#1FAF6A'], lead: 'en', jp: 'おにぎり', en: 'GOING<br>SHOPPING!', textX: 620, badge: 'BEGINNER JAPANESE',
      actors: [{node: haru({expr: 'surprised', pose: ASK, turn: 15, mouth: 'o'}), x: 300, y: 930, s: 1.45},
               {node: drawOnigiri(), x: 520, y: 560, s: 2.2}, {node: drawTea(), x: 90, y: 640, s: 2.0}]},
    b: {bg: ['#FFD95E', '#FF8A3D'], jp: 'これは<br>なんですか？', en: "What's this?", textX: 640, badge: 'BEGINNER JAPANESE',
      actors: [{node: haru({expr: 'happy', pose: POINT_R, turn: 25, mouth: 'a'}), x: 300, y: 930, s: 1.45},
               {node: drawOnigiri(), x: 560, y: 520, s: 2.4}]},
  },
};

const ep = Number(process.argv[2] ?? 4);
const want = process.argv.slice(3);
const variants = Object.entries(EPISODES[ep] ?? {}).filter(([k]) => !want.length || want.includes(k));
if (!variants.length) throw new Error(`no thumbnail variants for episode ${ep}`);
const OUT = new URL('../../out/thumbs-v2/', import.meta.url).pathname;
mkdirSync(OUT, {recursive: true});

/** Manga burst: alternating rays from behind the characters. */
function burst([c1, c2]: [string, string], cx = 330, cy = 400): SvgNode {
  const rays: SvgNode[] = [];
  for (let i = 0; i < 36; i += 2) {
    const a0 = (i / 36) * Math.PI * 2, a1 = ((i + 1) / 36) * Math.PI * 2, R = 1600;
    rays.push(h('path', {d: `M${cx} ${cy} L${cx + R * Math.cos(a0)} ${cy + R * Math.sin(a0)} L${cx + R * Math.cos(a1)} ${cy + R * Math.sin(a1)} Z`, fill: '#FFFFFF', opacity: 0.13}));
  }
  return g([h('defs', {}, [h('radialGradient', {id: 'bg', cx: cx / 1280, cy: cy / 720, r: 0.9}, [h('stop', {offset: '0', 'stop-color': c1}), h('stop', {offset: '1', 'stop-color': c2})])]),
    h('rect', {width: 1280, height: 720, fill: 'url(#bg)'}), ...rays]);
}

const text = (s: string, size: number, color: string, stroke: string, sw: number, extra = '') =>
  `<div style="font-family:${FX_FONT};font-weight:900;font-size:${size}px;color:${color};-webkit-text-stroke:${sw}px ${stroke};paint-order:stroke fill;line-height:1.08;${extra}">${s}</div>`;

const {chromium} = createRequire(new URL('../package.json', import.meta.url).pathname)('playwright');
const browser = await chromium.launch();
const page = await browser.newPage({viewport: {width: 1280, height: 720}});
for (const [key, v] of variants) {
  const svg = toSvg(h('svg', {xmlns: 'http://www.w3.org/2000/svg', width: 1280, height: 720, viewBox: '0 0 1280 720'}, [burst(v.bg), ...v.actors.map(at)]));
  const lines = v.jp.split('<br>'), longest = Math.max(...lines.map(l => [...l].length));
  const jpSize = Math.min(150, Math.floor((1280 - v.textX - 40) / (longest * 1.04)));
  const enLongest = Math.max(...v.en.split('<br>').map(l => l.length));
  const enSize = Math.min(130, Math.floor((1280 - v.textX - 40) / (enLongest * 0.62)));
  const block = v.lead === 'en'
    ? `${text(v.en, enSize, '#FFE14D', '#2B2440', 24, 'white-space:nowrap')}${text(v.jp, 96, '#FFFFFF', '#2B2440', 18)}`
    : `${text(v.jp, jpSize, '#FFFFFF', '#2B2440', 26, 'white-space:nowrap')}${text(v.en, 54, '#FFE14D', '#2B2440', 14)}`;
  await page.setContent(`<html><body style="margin:0;width:1280px;height:720px;position:relative;overflow:hidden">
    <div style="position:absolute;left:0;top:0">${svg}</div>
    ${v.badge ? `<div style="position:absolute;left:30px;top:26px;background:#E8343B;border:6px solid #fff;border-radius:22px;padding:8px 22px 10px;box-shadow:0 6px 0 rgba(0,0,0,.25)">${text(v.badge, 40, '#fff', '#fff', 0, 'letter-spacing:1px')}</div>` : ''}
    <div style="position:absolute;left:${v.textX}px;right:30px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;gap:18px;padding-bottom:40px">
      ${block}
    </div>
  </body></html>`);
  await page.waitForTimeout(250);
  const file = `${OUT}ep${ep}-${key}.png`;
  await page.screenshot({path: file});
  console.log('wrote', file);
}
await browser.close();
