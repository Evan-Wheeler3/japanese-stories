// Minimal SVG node tree. Rig parts build these; renderers turn them into
// SVG strings (stills, tests) or React elements (Remotion).
export type Attrs = Record<string, string | number | undefined>;
export type SvgNode = {tag: string; attrs: Attrs; children: SvgNode[]; text?: string};

export const h = (tag: string, attrs: Attrs = {}, children: SvgNode[] = []): SvgNode => ({tag, attrs, children});
export const g = (children: SvgNode[], attrs: Attrs = {}): SvgNode => h('g', attrs, children);
export const label = (text: string, attrs: Attrs): SvgNode => ({tag: 'text', attrs, children: [], text});

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const fmt = (v: string | number) => typeof v === 'number' ? String(Math.round(v * 10) / 10) : v;

export function toSvg(node: SvgNode): string {
  const attrs = Object.entries(node.attrs)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => `${k}="${esc(fmt(v as string | number))}"`)
    .join(' ');
  const inner = (node.text ? esc(node.text) : '') + node.children.map(toSvg).join('');
  return inner ? `<${node.tag} ${attrs}>${inner}</${node.tag}>` : `<${node.tag} ${attrs}/>`;
}
