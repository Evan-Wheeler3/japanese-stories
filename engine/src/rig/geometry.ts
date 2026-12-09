export type P = [number, number];
/** Darken a #RRGGBB colour toward black by k (0..1). Used for far-side limbs. */
export function darken(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16), f = (v: number) => Math.round(v * (1 - k)).toString(16).padStart(2, '0');
  return `#${f(n >> 16)}${f((n >> 8) & 255)}${f(n & 255)}`;
}
export const DEG = Math.PI / 180;
export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export function smoothstep(a: number, b: number, x: number) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}
/** Wrap an angle in degrees to (-180, 180]. */
export const wrap = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180;

const r1 = (v: number) => Math.round(v * 10) / 10;
export const pt = (p: P) => `${r1(p[0])},${r1(p[1])}`;

function towards(p: P, q: P, r: number): P {
  const dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy) || 1, k = Math.min(r, len / 2) / len;
  return [p[0] + dx * k, p[1] + dy * k];
}
/** Closed polygon with rounded corners. */
export function roundedPoly(pts: P[], r: number): string {
  return pts.map((p1, i) => {
    const p0 = pts[(i - 1 + pts.length) % pts.length], p2 = pts[(i + 1) % pts.length];
    return `${i ? 'L' : 'M'}${pt(towards(p1, p0, r))} Q${pt(p1)} ${pt(towards(p1, p2, r))}`;
  }).join(' ') + ' Z';
}
/** Closed path straight through dense points. */
export const polyPath = (pts: P[]) => 'M' + pts.map(pt).join(' L') + ' Z';
/** Closed path softly curved through points (quadratic through midpoints). */
export function smoothClosed(pts: P[]): string {
  const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M${pt(mid(pts[pts.length - 1], pts[0]))}`;
  pts.forEach((p, i) => { d += ` Q${pt(p)} ${pt(mid(p, pts[(i + 1) % pts.length]))}`; });
  return d + ' Z';
}
