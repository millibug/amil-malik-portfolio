/** Reads the Markdown in content/. Handles only the shapes those files use. */
const files = import.meta.glob('../../content/**/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

export type Section = { name: string; text: string };
export type Doc = { meta: Record<string, string>; title: string; intro: string[]; sections: Section[] };

export function load(path: string): Doc {
  const raw = files[`../../content/${path}.md`];
  if (!raw) throw new Error(`No content file: ${path}`);
  const [, front, ...rest] = raw.split(/^---$/m);
  const meta = Object.fromEntries(front.trim().split('\n').map((line) => {
    const at = line.indexOf(':');
    return [line.slice(0, at).trim(), line.slice(at + 1).trim().replace(/^"(.*)"$/, '$1')];
  }));
  const [head, ...parts] = rest.join('---').split(/^## /m);
  const title = head.match(/^# (.+)$/m)?.[1] ?? meta.title;
  const intro = head.split('\n').filter((l) => l.trim() && !l.startsWith('#'));
  const sections = parts.map((p) => { const [name, ...body] = p.split('\n'); return { name: name.trim(), text: body.join('\n').trim() }; });
  return { meta, title, intro, sections };
}

export const section = (doc: Doc, name: string) => doc.sections.find((s) => s.name === name);

export type Block =
  | { type: 'p'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'h'; text: string }
  | { type: 'table'; head: string[]; rows: string[][] }
  | { type: 'live' };

export function blocks(text: string): Block[] {
  const out: Block[] = [];
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    if (line.startsWith('|')) {
      const table: string[][] = [];
      for (; i < lines.length && lines[i].startsWith('|'); i++) {
        if (!/^\|[\s\-|]+$/.test(lines[i])) table.push(lines[i].trim().slice(1, -1).split('|').map((c) => c.trim()));
      }
      i--;
      out.push({ type: 'table', head: table[0], rows: table.slice(1) });
    } else if (line.startsWith('- ')) {
      const last = out.at(-1);
      if (last?.type === 'list') last.items.push(line.slice(2)); else out.push({ type: 'list', items: [line.slice(2)] });
    } else if (line.startsWith('### ')) out.push({ type: 'h', text: line.slice(4) });
    else if (line === '[Open the live build]') out.push({ type: 'live' });
    else out.push({ type: 'p', text: line });
  }
  return out;
}

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Inline Markdown: bold, plus the two links the copy marks in prose. */
export const inline = (s: string) => escape(s)
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace('[design system]', '<a href="/design-system/">design system</a>')
  .replace('readyin3.co.uk', '<a href="https://readyin3.co.uk">readyin3.co.uk</a>');

export const plain = (s: string) => s.replace(/\*\*/g, '');

/** "[Case 01] RevOps data · Built myself · 3 hrs" */
export function evidence(line: string) {
  const m = line.match(/^\[(.+?)\]\s*(.*)$/);
  const [index, rest] = m ? [m[1], m[2]] : [undefined, line];
  return { index, facts: rest.split(' · ') };
}

export function screens(text: string) {
  return [...text.matchAll(/^\d+\. \*\*(.+?)\*\* (.+?)\n\s+- Alt: (.+)$/gm)].map(([, name, note, alt]) => ({ name, note, alt }));
}
