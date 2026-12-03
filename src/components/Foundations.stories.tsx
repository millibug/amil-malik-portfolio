import type { Meta, StoryObj } from '@storybook/react-vite';
import tokens from '../../tokens/tokens.json';

type TypeStyle = { name: string; fontSize: string; lineHeight: string; sample: string };
const typeStyles = (tokens.type.groups as { styles: TypeStyle[] }[]).flatMap((g) => g.styles);

const meta: Meta = { title: 'Foundations' };
export default meta;

export const Colour: StoryObj = { render: () => (
  <div className="sb-grid">{tokens.color.tokens.map((c) => (
    <div key={c.name}>
      <div className="sb-swatch" style={{ background: `var(--${c.name})` }} />
      <p className="data">--{c.name}</p>
      <p className="body-s sb-muted">{c.usage}</p>
    </div>))}
  </div>) };

export const Type: StoryObj = { render: () => (
  <div className="sb-stack">{typeStyles.map((s) => (
    <div key={s.name}>
      <p className="data sb-muted">.{s.name} · {s.fontSize} / {s.lineHeight}</p>
      <div className={s.name}>{s.sample}</div>
    </div>))}
  </div>) };

export const Spacing: StoryObj = { render: () => (
  <div className="sb-stack">{[...tokens.spacing.tokens, ...tokens.radius.tokens].map((t) => (
    <div key={t.name}>
      <p className="data">--{t.name} · {t.value}</p>
      <p className="body-s sb-muted">{t.usage}</p>
      {t.name.startsWith('space')
        ? <div style={{ width: t.value, height: 12, background: 'var(--text)' }} />
        : <div style={{ width: 64, height: 40, border: '1px solid var(--text)', borderRadius: t.value }} />}
    </div>))}
  </div>) };
