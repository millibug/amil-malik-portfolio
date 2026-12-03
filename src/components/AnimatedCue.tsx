import { useEffect, useRef, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import './AnimatedCue.css';
import { withCue } from './Cue';
import type cueContent from '../../content/cue.json';

/** Desktop only: phones and tablets get the still headline. Keep in step with AnimatedCue.css and index.astro. */
const DESKTOP = '(min-width: 768px) and (hover: hover) and (pointer: fine)';
const REDUCED = '(prefers-reduced-motion: reduce)';
const DWELL_MS = 700;
const NOISE_MS = 3500;
const PAUSE_MS = 1800;
const MS_PER_WORD = 220;
const STAGE_W = 1280;
const STAGE_H = 800;
const DOTS = 150;

function useMedia(query: string) {
  return useSyncExternalStore(
    (notify) => { const m = window.matchMedia(query); m.addEventListener('change', notify); return () => m.removeEventListener('change', notify); },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export type AnimatedCueProps = {
  headline: string; cueWord: string;
  name: string; title: string;
  cv?: { label: string; href: string };
  content: typeof cueContent;
  /** Storybook: open straight on a step (1 to 5), with no noise. */
  preview?: number;
  reducedMotion?: boolean;
};

export function AnimatedCue({ headline, cueWord, name, title, cv, content, preview, reducedMotion }: AnimatedCueProps) {
  const desktop = useMedia(DESKTOP);
  const systemReduced = useMedia(REDUCED);
  const reduced = reducedMotion ?? systemReduced;
  const trigger = useRef<HTMLSpanElement>(null);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!desktop || !trigger.current || !root.current) return;
    return run(trigger.current, root.current, content, reduced, preview);
  }, [desktop, reduced, content, preview]);

  const at = headline.indexOf(cueWord);
  if (!desktop || at < 0) {
    return <div className="animated-cue"><h1 className="animated-cue-headline">{withCue(headline, cueWord)}</h1></div>;
  }
  return (
    <div className="animated-cue">
      <h1 className="animated-cue-headline">
        {headline.slice(0, at)}
        <span ref={trigger} className="cue-word cue-highlight animated-cue-trigger" role="button" tabIndex={0} aria-label={`${cueWord}. ${content.label}`}>{cueWord}</span>
        {headline.slice(at + cueWord.length)}
      </h1>
      <p className="label animated-cue-hint" aria-hidden="true">{content.hint}</p>
      {typeof document !== 'undefined' && createPortal(
        <div ref={root} className="story" role="dialog" aria-modal="true" aria-label={content.controls.dialog} aria-hidden="true">
          <div className="story-noise" aria-hidden="true" />
          <div className="story-stage">
            <div className="story-strip"><span className="body">{name} · {title}</span>{cv && <a className="label" href={cv.href}>{cv.label}</a>}</div>
            <div className="story-dots" aria-hidden="true" />
            <div className="story-scene" aria-live="polite" />
            <div className="story-controls"><button type="button" className="label story-play">{content.controls.pause}</button><button type="button" className="label story-close">{content.controls.close}</button></div>
            <div className="story-index" />
          </div>
          <p className="story-pause">{content.pause}</p>
        </div>,
        document.body,
      )}
    </div>
  );
}

/** Text from content/cue.json, escaped, with *word* turned into the cue mark. */
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const md = (s: string) => esc(s).replace(/\*(.+?)\*/g, '<span class="cue-word cue-highlight">$1</span>');

/** The animation itself. Imperative on purpose: a few hundred moving parts, no React re-renders. Returns a clean-up. */
function run(trigger: HTMLElement, root: HTMLDivElement, c: typeof cueContent, reduced: boolean, preview?: number) {
  const q = <T extends HTMLElement>(s: string) => root.querySelector(s) as T;
  const noise = q('.story-noise'), stage = q('.story-stage'), dl = q('.story-dots'), sc = q('.story-scene'), ix = q('.story-index');
  const pause = q('.story-pause'), play = q<HTMLButtonElement>('.story-play'), close = q<HTMLButtonElement>('.story-close');
  const hint = trigger.closest('.animated-cue')?.querySelector('.animated-cue-hint');
  let phase: 'idle' | 'noise' | 'still' | 'clarity' = 'idle';
  let timers: number[] = [], raf = 0, step = 0, auto = true, byKey = false, dwell = 0, scale = 1, ox = 0, oy = 0;
  let frags: { x: number; y: number; w: number }[] = [];

  const later = (f: () => void, ms: number) => { timers.push(window.setTimeout(f, ms)); };
  const stop = () => { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); };
  const set = (p: typeof phase) => { phase = p; root.dataset.phase = p; root.setAttribute('aria-hidden', String(p !== 'clarity')); };

  const fit = () => {
    const vw = window.innerWidth, vh = window.innerHeight;
    scale = Math.min(vw / STAGE_W, vh / STAGE_H, 1.25);
    ox = (vw - STAGE_W * scale) / 2; oy = (vh - STAGE_H * scale) / 2;
    stage.style.transform = `translate(${ox}px,${oy}px) scale(${scale})`;
  };
  fit();
  window.addEventListener('resize', fit);

  dl.innerHTML = '<i></i>'.repeat(DOTS);
  const dots = [...dl.children] as HTMLElement[];
  const put = (i: number, x: number, y: number, o: number, hollow = false, s = 1) => {
    const d = dots[i];
    d.style.transform = `translate(${x - 4}px,${y - 4}px) scale(${s})`;
    d.style.opacity = String(o);
    d.className = hollow ? 'hollow' : '';
  };
  ix.innerHTML = c.steps.map((s, i) => `<button type="button" data-n="${i + 1}"><i></i><span class="label">0${i + 1}  ${esc(s.toUpperCase())}</span></button>`).join('');

  const startNoise = () => {
    if (phase !== 'idle') return;
    hint?.classList.remove('on');
    set('noise'); noise.innerHTML = ''; frags = [];
    const vw = window.innerWidth, vh = window.innerHeight, total = Math.round(200 * Math.min(1.6, (vw * vh) / (STAGE_W * STAGE_H)));
    const t0 = performance.now(); let made = 0;
    const tick = (now: number) => {
      const t = reduced ? 1 : Math.min(1, (now - t0) / NOISE_MS), want = Math.floor(total * t * t);
      while (made < want) {
        const i = made++, k = i % 9, x = 16 + Math.random() * (vw - 32), y = 12 + Math.random() * (vh - 24);
        const e = document.createElement('span');
        e.className = k < 5 ? 'm' : k < 8 ? 's' : 'l';
        e.textContent = c.fragments[(i * 7) % c.fragments.length];
        e.style.transform = `translate(${x}px,${y}px)`;
        noise.appendChild(e);
        frags.push({ x, y, w: 0 });
      }
      if (t < 1) raf = requestAnimationFrame(tick); else still();
    };
    raf = requestAnimationFrame(tick);
  };
  const cancel = () => { stop(); set('idle'); later(() => { if (phase === 'idle') noise.innerHTML = ''; }, 600); };
  const still = () => { set('still'); later(clarity, reduced ? 900 : PAUSE_MS); };

  const clarity = () => {
    const spans = [...noise.children] as HTMLElement[];
    frags.forEach((f, i) => { f.w = spans[i]?.offsetWidth ?? 40; });
    set('clarity');
    document.documentElement.classList.add('story-open');
    dl.classList.add('now');
    for (let i = 0; i < DOTS; i++) {
      const f = frags.length ? frags[i % frags.length] : { x: ox + 640 * scale, y: oy + 400 * scale, w: 0 };
      put(i, (f.x + f.w / 2 - ox) / scale, (f.y + 9 - oy) / scale, frags.length ? 0.5 : 0, false, 0.6);
    }
    void dl.offsetWidth; dl.classList.remove('now');
    root.focus();
    later(() => go(1), 350);
  };

  /** Scene builders, in 1280x800 stage pixels. R places a line of text centred on y. */
  const R = (x: number, y: number, lh: number, h: string, cls = '', d = 0, w = 0) =>
    `<div class="it ${cls}" style="left:${x}px;top:${y - lh / 2}px;line-height:${lh}px;${w ? `width:${w}px;` : ''}animation-delay:${d}ms">${h}</div>`;
  const L = (x: number, y: number, w: number, strong = false, d = 0) => `<div class="ln${strong ? ' strong' : ''}" style="left:${x}px;top:${y}px;width:${w}px;animation-delay:${d}ms"></div>`;
  const N = (x: number, y: number, r: number, strong: boolean, d: number) => `<div class="nd${strong ? ' strong' : ''}" style="left:${x - r}px;top:${y - r}px;width:${2 * r}px;height:${2 * r}px;animation-delay:${d}ms"></div>`;

  const scenes: (() => string)[] = [
    () => {
      const s = c.decision;
      let h = R(120, 160, 24, esc(s.lead), 'lead') + R(120, 232, 60, esc(s.question), 'q', 150) + R(120, 292, 28, esc(s.who), 'secondary m', 300) + L(126, 390, 870, false, 350);
      s.tasks.forEach((t, i) => { const x = 126 + i * 290, hard = i === s.hard; h += N(x, 390, hard ? 8 : 4, hard, 500 + i * 140) + R(x - 2, 430, 30, hard ? `<span class="tag">${esc(t)}</span>` : esc(t), hard ? '' : 'secondary', 560 + i * 140); });
      return h + R(126, 640, 16, esc(s.note.toUpperCase()), 'label muted', 1100);
    },
    () => {
      const s = c.cues;
      let h = R(120, 160, 24, esc(s.lead), 'lead') + R(800, 222, 16, esc(s.method.toUpperCase()), 'label muted', 500);
      s.items.forEach((t, i) => { const y = 266 + i * 72; h += R(150, y, 44, md(t), ['l', 'l secondary', 'l secondary', 'l muted'][i], 250 + i * 160) + L(120, y + 30, 660, false, 300 + i * 160); });
      return h;
    },
    () => {
      const s = c.structure;
      let h = R(120, 160, 24, esc(s.lead), 'lead');
      s.columns.forEach((col, i) => { const x = 120 + i * 340; h += L(x, 236, 300, false, 100 + i * 120) + R(x, 276, 26, esc(col.question), 'secondary', 200 + i * 120) + R(x, 334, 48, col.key ? `<span class="tag">${esc(col.answer)}</span>` : esc(col.answer), 'xl', 300 + i * 120); });
      return h + R(120, 630, 16, esc(s.note.toUpperCase()), 'label muted', 1000);
    },
    () => {
      const s = c.agents;
      let h = R(120, 160, 24, esc(s.lead), 'lead') + R(120, 222, 16, esc(s.agentLabel.toUpperCase()), 'label muted', 150);
      s.agentTasks.forEach(([t, tag], i) => { const y = 274 + i * 48; h += R(150, y, 32, esc(t), 'm secondary', 250 + i * 120) + R(900, y, 16, esc(tag.toUpperCase()), 'label muted', 300 + i * 120); });
      h += L(120, 444, 420, true, 700) + L(760, 444, 400, true, 700) + R(566, 444, 36, md(s.line), 'm', 900) + R(120, 504, 16, esc(s.humanLabel.toUpperCase()), 'label muted', 1100);
      s.humanTasks.forEach((t, i) => { h += R(150, 556 + i * 48, 36, esc(t), 'm', 1200 + i * 140); });
      return h;
    },
    () => {
      const s = c.disclosure;
      let h = R(120, 160, 24, esc(s.lead), 'lead') + R(120, 230, 60, esc(s.question), 'q', 100) + L(120, 280, 1040, false, 200);
      s.evidence.forEach(([t, src], i) => { const y = 332 + i * 50; h += R(150, y, i ? 32 : 42, md(t), i ? 'm secondary' : 'l', 300 + i * 120) + R(930, y, 16, esc(src.toUpperCase()), 'label muted', 420 + i * 100); });
      h += L(120, 422, 1040, false, 500);
      h += R(120, 460, 44, s.layers.map(([n], i) => `<button type="button" class="layer" data-k="${i}" aria-expanded="false" aria-controls="story-layer">${esc(n)}  +</button>`).join(''), '', 650);
      h += R(120, 520, 52, '<div id="story-layer" class="layer-text"></div>', '', 700, 1040) + L(120, 570, 1040, false, 700);
      h += R(150, 610, 30, esc(s.yourCall), 'm', 850);
      h += R(120, 670, 44, s.choices.map((n) => `<button type="button" class="choice" aria-pressed="false">${esc(n)}</button>`).join('') + '<span class="saved secondary" role="status"></span>', '', 950);
      return h + R(1004, 630, 16, esc(s.fictional.toUpperCase()), 'label muted', 1100) + R(1004, 676, 30, `<a href="${esc(s.realWork.href)}">${esc(s.realWork.label)} <span aria-hidden="true">→</span></a>`, '', 1300);
    },
  ];
  const layouts: ((i: number) => void)[] = [
    (i) => put(i, 126 + (i % 30) * 29, 560 + Math.floor(i / 30) * 16, 0.2, false, 0.5),
    (i) => (i < 4 ? put(i, 126, 266 + i * 72, [1, 0.8, 0.7, 0.5][i]) : put(i, 880 + ((i * 37) % 280), 250 + ((i * 53) % 340), 0.16, false, 0.5)),
    (i) => {
      const counts = c.structure.columns.map((col) => col.evidence);
      let k = i, col = 0;
      while (col < counts.length && k >= counts[col]) { k -= counts[col]; col++; }
      if (col < counts.length) put(i, 124 + col * 340 + (k % 12) * 22, 422 + Math.floor(k / 12) * 22, c.structure.columns[col].key ? 0.9 : 0.35, false, 0.7);
      else put(i, 126 + (i % 30) * 29, 720, 0, false, 0.4);
    },
    (i) => {
      const a = c.agents.agentTasks.length, h = c.agents.humanTasks.length;
      if (i < a) put(i, 126, 274 + i * 48, 1, true, 1.1);
      else if (i < a + h) put(i, 126, 556 + (i - a) * 48, 1, false, 1.1);
      else put(i, 640, 444, 0, false, 0.3);
    },
    (i) => (i < 2 ? put(i, 126, 332 + i * 50, 1, true, 1.1) : i === 2 ? put(i, 126, 610, 1, false, 1.1) : put(i, 640, 444, 0, false, 0.3)),
  ];

  const go = (n: number) => {
    stop(); step = n;
    sc.innerHTML = scenes[n - 1]();
    for (let i = 0; i < DOTS; i++) layouts[n - 1](i);
    const words = (sc.textContent ?? '').trim().split(/\s+/).length;
    const dur = 1500 + words * MS_PER_WORD + (reduced ? 1500 : 0);
    [...ix.children].forEach((b, i) => {
      const bar = b.querySelector('i') as HTMLElement;
      b.classList.toggle('current', i === n - 1);
      b.setAttribute('aria-current', i === n - 1 ? 'step' : 'false');
      bar.style.transition = 'none';
      bar.style.width = i < n - 1 || (i === n - 1 && n === 5) ? '100%' : '0';
      if (i === n - 1 && auto && n < 5) { void bar.offsetWidth; bar.style.transition = `width ${dur}ms linear`; bar.style.width = '100%'; }
    });
    play.textContent = n === 5 ? c.controls.replay : auto ? c.controls.pause : c.controls.play;
    if (n === 5) wireLast();
    if (auto && n < 5) later(() => go(n + 1), dur);
  };
  const wireLast = () => {
    const text = sc.querySelector('.layer-text') as HTMLElement, saved = sc.querySelector('.saved') as HTMLElement;
    sc.querySelectorAll<HTMLButtonElement>('.layer').forEach((b) => b.addEventListener('click', () => {
      const open = b.getAttribute('aria-expanded') !== 'true';
      sc.querySelectorAll('.layer').forEach((x) => x.setAttribute('aria-expanded', 'false'));
      b.setAttribute('aria-expanded', String(open));
      text.textContent = open ? c.disclosure.layers[Number(b.dataset.k)][1] : '';
    }));
    sc.querySelectorAll<HTMLButtonElement>('.choice').forEach((b) => b.addEventListener('click', () => {
      sc.querySelectorAll('.choice').forEach((x) => x.setAttribute('aria-pressed', 'false'));
      b.setAttribute('aria-pressed', 'true');
      saved.textContent = c.disclosure.saved.replace('{choice}', b.textContent ?? '');
    }));
  };
  const shut = () => {
    stop(); set('idle'); step = 0; auto = true; sc.innerHTML = '';
    dots.forEach((d) => { d.style.opacity = '0'; });
    document.documentElement.classList.remove('story-open');
    later(() => { if (phase === 'idle') noise.innerHTML = ''; }, 600);
    if (byKey) trigger.focus();
    byKey = false;
  };

  const onEnter = () => { clearTimeout(dwell); if (phase === 'idle') hint?.classList.add('on'); dwell = window.setTimeout(startNoise, DWELL_MS); };
  const onLeave = () => { clearTimeout(dwell); hint?.classList.remove('on'); if (phase === 'noise' && !byKey) cancel(); };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); byKey = true; startNoise(); } };
  const onEsc = (e: KeyboardEvent) => { if (e.key === 'Escape' && phase !== 'idle') shut(); };
  const onPlay = () => {
    if (step === 5) { const k = byKey; shut(); byKey = k; window.setTimeout(startNoise, 700); return; }
    auto = !auto;
    if (auto) { go(step + 1); return; }
    stop();
    play.textContent = c.controls.play;
    const bar = ix.children[step - 1]?.querySelector('i') as HTMLElement | undefined;
    if (bar) { bar.style.width = getComputedStyle(bar).width; bar.style.transition = 'none'; }
  };
  const onIndex = (e: MouseEvent) => { const b = (e.target as HTMLElement).closest('button'); if (b && phase === 'clarity') { auto = false; go(Number(b.dataset.n)); } };

  trigger.addEventListener('mouseenter', onEnter);
  trigger.addEventListener('mouseleave', onLeave);
  trigger.addEventListener('keydown', onKey);
  document.addEventListener('keydown', onEsc);
  play.addEventListener('click', onPlay);
  close.addEventListener('click', shut);
  ix.addEventListener('click', onIndex);
  root.tabIndex = -1;
  set('idle');
  if (preview) { set('clarity'); auto = false; go(Math.min(5, Math.max(1, preview))); }

  return () => {
    stop(); clearTimeout(dwell);
    document.documentElement.classList.remove('story-open');
    window.removeEventListener('resize', fit);
    trigger.removeEventListener('mouseenter', onEnter);
    trigger.removeEventListener('mouseleave', onLeave);
    trigger.removeEventListener('keydown', onKey);
    document.removeEventListener('keydown', onEsc);
    play.removeEventListener('click', onPlay);
    close.removeEventListener('click', shut);
    ix.removeEventListener('click', onIndex);
  };
}
