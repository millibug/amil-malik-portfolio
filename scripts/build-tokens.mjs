// tokens/tokens.json -> src/styles/tokens.css. Paper theme is the default; [data-theme="ink"] flips colours.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
mkdirSync('src/styles', { recursive: true });
const t = JSON.parse(readFileSync('tokens/tokens.json', 'utf8'));
const [first, second] = t.color.themes.map((x) => x.id);
const val = (v, th) => (typeof v === 'string' ? v : v[th] ?? v[first]);
const colours = (th) => t.color.tokens.map((c) => `  --${c.name}: ${val(c.value, th)};`).join('\n');
const flat = ['spacing', 'radius'].flatMap((k) => t[k].tokens.map((x) => `  --${x.name}: ${x.value};`)).join('\n');
const fams = Object.entries(t.type.families).map(([k, v]) => `  --font-${k}: ${v};`).join('\n');
const styles = t.type.groups.flatMap((g) => g.styles.map((s) => {
  const fam = s.family ?? g.family;
  return `.${s.name} { font-family: var(--font-${fam}); font-size: ${s.fontSize}; line-height: ${s.lineHeight}; font-weight: ${s.fontWeight};${s.letterSpacing ? ` letter-spacing: ${s.letterSpacing};` : ''}${s.fontStyle ? ` font-style: ${s.fontStyle};` : ''} }`;
})).join('\n');
writeFileSync('src/styles/tokens.css', `/* Generated from tokens/tokens.json. Do not edit. */\n:root, [data-theme="${first}"] {\n${colours(first)}\n}\n[data-theme="${second}"] {\n${colours(second)}\n}\n:root {\n${flat}\n${fams}\n}\n${styles}\n`);
console.log('tokens.css written');
