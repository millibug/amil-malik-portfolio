import { useEffect, useRef, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import './AnimatedCue.css';
import { withCue } from './Cue';
import type cueContent from '../../content/cue.json';

/** Desktop only: phones and tablets get the still headline. Keep in step with index.astro. */
const DESKTOP = '(min-width: 768px) and (hover: hover) and (pointer: fine)';
const REDUCED = '(prefers-reduced-motion: reduce)';
const DWELL_MS = 700;
const NOISE_MS = 2500;
const NOISE_N = 120;
/** Reading pace: 160 words a minute (BBC subtitle guidance), counted once the words are on screen. */
const MS_PER_WORD = 375;
const SETTLE_MS = 1500;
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
  /** One line under the headline, before the start link. */
  sub?: string;
  /** Storybook: open straight on a screen (1 to 5), paused, with no noise. */
  preview?: number;
  reducedMotion?: boolean;
};

export function AnimatedCue({ headline, cueWord, name, title, cv, content, sub, preview, reducedMotion }: AnimatedCueProps) {
  const desktop = useMedia(DESKTOP);
  const systemReduced = useMedia(REDUCED);
  const reduced = reducedMotion ?? systemReduced;
  const trigger = useRef<HTMLSpanElement>(null);
  const start = useRef<HTMLButtonElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const c = content.controls;

  useEffect(() => {
    if (!desktop || !trigger.current || !start.current || !root.current) return;
    return run(trigger.current, start.current, root.current, content, reduced, preview);
  }, [desktop, reduced, content, preview]);

  const at = headline.indexOf(cueWord);
  if (!desktop || at < 0) {
    return <div className="animated-cue"><h1 className="animated-cue-headline">{withCue(headline, cueWord)}</h1>{sub && <p className="lead animated-cue-sub">{sub}</p>}</div>;
  }
  return (
    <div className="animated-cue">
      <h1 className="animated-cue-headline">
        {headline.slice(0, at)}
        <span ref={trigger} className="cue-word cue-highlight animated-cue-trigger">{cueWord}</span>
        {headline.slice(at + cueWord.length)}
      </h1>
      {sub && <p className="lead animated-cue-sub">{sub}</p>}
      <button ref={start} type="button" className="body animated-cue-start"><span aria-hidden="true">▶</span> {content.start}</button>
      <p className="label animated-cue-hint" aria-hidden="true">{content.hint}</p>
      {typeof document !== 'undefined' && createPortal(
        <div ref={root} className="story" role="dialog" aria-modal="true" aria-label={content.dialog} aria-hidden="true" data-phase="idle">
          <div className="story-noise" aria-hidden="true" />
          <div className="story-stage">
            <div className="story-world" aria-hidden="true"><svg className="story-map" viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} width={STAGE_W} height={STAGE_H} /><div className="story-dots" /></div>
            <div className="story-pages" aria-hidden="true" />
            <div className="story-band" aria-hidden="true" />
            <div className="story-strip"><span className="body">{name} · {title}</span>{cv && <a className="label" href={cv.href}>{cv.label}</a>}</div>
            <div className="story-text" aria-live="polite" />
            <a className="story-cta" data-track="cue_cta" href={content.cta.href}>{content.cta.label}{'\u00a0'}<span aria-hidden="true">→</span></a>
            <button type="button" className="story-close">{c.close}</button>
            <div className="story-controls">
              <span className="story-progress" aria-hidden="true">{content.screens.map((_, i) => <i key={i} />)}</span>
              <span className="story-position visually-hidden" />
              <button type="button" className="story-back"><span aria-hidden="true">←</span> {c.back}</button>
              <button type="button" className="story-pause" aria-pressed="false">{c.pause}</button>
              <button type="button" className="story-next">{c.next} <span aria-hidden="true">→</span></button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}

const esc = (s: string) => s.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);

/** The animation. Imperative on purpose: a few hundred moving parts and no React re-renders. Returns a clean-up. */
function run(trigger: HTMLElement, startBtn: HTMLButtonElement, root: HTMLDivElement, c: typeof cueContent, reduced: boolean, preview?: number) {
  const q = <T extends Element = HTMLElement>(s: string) => root.querySelector(s) as unknown as T;
  const noise = q('.story-noise'), stage = q('.story-stage'), world = q('.story-world'), map = q<SVGSVGElement>('.story-map'), dl = q('.story-dots');
  const pages = q('.story-pages'), band = q('.story-band'), text = q('.story-text'), cta = q('.story-cta'), progress = q('.story-progress'), position = q('.story-position');
  const back = q<HTMLButtonElement>('.story-back'), pause = q<HTMLButtonElement>('.story-pause'), next = q<HTMLButtonElement>('.story-next'), close = q<HTMLButtonElement>('.story-close');
  const hint = trigger.closest('.animated-cue')?.querySelector('.animated-cue-hint');
  const total = c.screens.length;

  let phase: 'idle' | 'noise' | 'clarity' = 'idle';
  let timers: number[] = [], adv = 0, raf = 0, dwell = 0, beat = 0;
  let paused = false, holdLeft = 0, holdStart = 0, armed = true, byKey = false, opener: HTMLElement | null = null;
  let scale = 1, ox = 0, oy = 0;
  let frags: { x: number; y: number; e: HTMLElement }[] = [];

  const later = (f: () => void, ms: number) => { timers.push(window.setTimeout(f, reduced ? Math.min(ms, 300) : ms)); };
  const stop = () => { timers.forEach(clearTimeout); timers = []; clearTimeout(adv); cancelAnimationFrame(raf); };
  const set = (p: typeof phase) => { phase = p; root.dataset.phase = p; root.setAttribute('aria-hidden', String(p !== 'clarity')); };

  const fit = () => {
    const vw = window.innerWidth, vh = window.innerHeight;
    scale = Math.min(vw / STAGE_W, vh / STAGE_H, 1.25);
    ox = (vw - STAGE_W * scale) / 2; oy = (vh - STAGE_H * scale) / 2;
    stage.style.transform = `translate(${ox}px,${oy}px) scale(${scale})`;
  };
  fit();
  window.addEventListener('resize', fit);

  // The service map, in 1280x800 stage pixels: 17 steps across 5 lanes, 3 of them judgement calls.
  const LANES = [330, 390, 450, 510, 570], SEQ = [0, 1, 2, 4, 3, 2, 1, 4, 3, 2, 1, 4, 3, 1, 2, 1, 0];
  const NODES = SEQ.map((l, i) => [256 + i * 48, LANES[l], l] as const), JUDGEMENT = [5, 9, 13], KEY = 9, AI_LANE = 3;
  const COLS = [400, 640, 880], TEAM_ROWS = [420, 480, 540, 600];
  const ZOOM = 'translate(820px,470px) scale(2.5) translate(-688px,-450px)';
  const diamond = (x: number, y: number, r: number) => `M${x} ${y - r} L${x + r} ${y} L${x} ${y + r} L${x - r} ${y}Z`;
  const drawMap = () => {
    const k = c.key;
    map.innerHTML = LANES.map((y) => `<line class="lane" x1="236" x2="1044" y1="${y}" y2="${y}" opacity="0"/>`).join('')
      + `<polyline class="path" points="${NODES.map((n) => `${n[0]},${n[1]}`).join(' ')}" stroke-dasharray="2400" stroke-dashoffset="2400" opacity="0"/>`
      + JUDGEMENT.map((i) => `<path class="dm" data-i="${i}" d="${diamond(NODES[i][0], NODES[i][1], 11)}" opacity="0"/>`).join('')
      + `<g class="dlab" opacity="0">${JUDGEMENT.map((i, k) => `<text x="${NODES[i][0]}" y="${NODES[i][1] - 24}" text-anchor="middle">${esc(c.decisions[k])}</text>`).join('')}</g>`
      + `<g class="key" opacity="0"><circle cx="262" cy="640" r="5" class="fill"/><text x="276" y="646">${esc(k.routine)}</text><path d="${diamond(420, 640, 9)}" class="fill-strong"/><text x="440" y="646">${esc(k.judgement)}</text><circle cx="610" cy="640" r="5" class="ring"/><text x="624" y="646">${esc(k.ai)}</text></g>`
      + '<defs><marker id="story-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M1 1 L9 5 L1 9" fill="none" stroke="currentColor" stroke-width="1.6"/></marker></defs>'
      + `<g class="team" opacity="0">${c.team.rows.map((r, i) => `<text x="120" y="${TEAM_ROWS[i] + 6}">${esc(r)}</text>`).join('')}`
      + `${COLS.map((x, k) => `<text class="head" x="${x}" y="${TEAM_ROWS[0] - 40}" text-anchor="middle">${esc(c.decisions[k])}</text>`).join('')}`
      + `<text x="${COLS[2] + 96}" y="${TEAM_ROWS[1] - 2}">${esc(c.team.loop[0])}</text><text x="${COLS[2] + 96}" y="${TEAM_ROWS[1] + 20}">${esc(c.team.loop[1])}</text></g>`
      + `<path class="arc" marker-end="url(#story-arrow)" d="M${COLS[2] + 14} ${TEAM_ROWS[2]} C ${COLS[2] + 86} ${TEAM_ROWS[2]}, ${COLS[2] + 86} ${TEAM_ROWS[0]}, ${COLS[2] + 16} ${TEAM_ROWS[0]}" opacity="0"/>`;
  };
  drawMap();
  const M = (s: string) => map.querySelector(s) as SVGElement;
  const MA = (s: string) => map.querySelectorAll<SVGElement>(s);

  dl.innerHTML = '<i></i>'.repeat(DOTS);
  const dots = [...dl.children] as HTMLElement[];
  const put = (i: number, x: number, y: number, o: number, hollow = false, s = 1) => {
    const d = dots[i];
    d.style.transform = `translate(${x - 5}px,${y - 5}px) scale(${s})`;
    d.style.opacity = String(o);
    d.className = hollow ? 'hollow' : '';
  };
  pages.innerHTML = Array.from({ length: 40 }, (_, i) => `<i${i === 23 ? ' class="cue"' : ''} style="height:${22 + ((i * 37) % 20)}px"></i>`).join('') + `<span>${esc(c.pages)}</span>`;

  const others = NODES.map((_, i) => i).filter((i) => !JUDGEMENT.includes(i));
  const agents = others.filter((i) => NODES[i][2] === AI_LANE), people = others.filter((i) => NODES[i][2] !== AI_LANE);
  const per = Math.ceil(people.length / JUDGEMENT.length);

  /** What each screen does to the picture. Returns the ms of movement before its words appear. */
  const pictures: (() => number)[] = [
    () => { band.style.opacity = '1'; noise.style.opacity = '0.55'; world.style.transform = 'none'; world.style.opacity = '0'; pages.style.opacity = '0'; return 600; },
    () => {
      band.style.opacity = '0'; noise.style.opacity = '0'; world.style.transform = 'none'; world.style.opacity = '1'; pages.style.opacity = '0';
      MA('.lane').forEach((l) => l.setAttribute('opacity', '1'));
      NODES.forEach((n, i) => put(i, n[0], n[1], JUDGEMENT.includes(i) ? 0 : n[2] === AI_LANE ? 1 : 0.8, n[2] === AI_LANE));
      for (let i = NODES.length; i < DOTS; i++) put(i, NODES[i % 17][0], NODES[i % 17][1], 0, false, 0.3);
      const arc = M('.arc'); arc.setAttribute('opacity', '0'); arc.style.strokeDashoffset = '900'; M('.team').setAttribute('opacity', '0'); MA('.dm').forEach((d) => { d.style.transform = ''; });
      later(() => { const p = M('.path'); p.setAttribute('opacity', '0.8'); p.style.strokeDashoffset = '0'; }, 1200);
      later(() => { MA('.dm').forEach((d) => d.setAttribute('opacity', '1')); M('.key').setAttribute('opacity', '1'); M('.dlab').setAttribute('opacity', '1'); }, 2600);
      return 3200;
    },
    () => {
      M('.key').setAttribute('opacity', '0'); M('.dlab').setAttribute('opacity', '0');
      world.style.transform = ZOOM; world.style.opacity = '1'; band.style.opacity = '1';
      NODES.forEach((n, i) => put(i, n[0], n[1], JUDGEMENT.includes(i) ? 0 : 0.15, n[2] === AI_LANE));
      const arc = M('.arc'); arc.setAttribute('opacity', '0'); arc.style.strokeDashoffset = '900'; M('.team').setAttribute('opacity', '0'); MA('.dm').forEach((d) => { d.style.transform = ''; });
      MA('.lane,.path').forEach((e) => e.setAttribute('opacity', '0.12'));
      MA('.dm').forEach((d) => d.setAttribute('opacity', Number(d.dataset.i) === KEY ? '1' : '0.3'));
      pages.classList.remove('gone'); pages.style.opacity = '0';
      later(() => { pages.style.opacity = '1'; }, 2200);
      later(() => pages.classList.add('gone'), 3100);
      return 3900;
    },
    () => {
      pages.style.opacity = '0'; band.style.opacity = '0'; world.style.transform = 'none'; world.style.opacity = '1';
      MA('.lane').forEach((l) => l.setAttribute('opacity', '0')); M('.path').setAttribute('opacity', '0'); M('.key').setAttribute('opacity', '0'); M('.dlab').setAttribute('opacity', '0');
      MA('.dm').forEach((d) => { const [x, y] = NODES[Number(d.dataset.i)], k = JUDGEMENT.indexOf(Number(d.dataset.i)); d.style.transform = `translate(${COLS[k] - x}px,${TEAM_ROWS[1] - y}px)`; d.setAttribute('opacity', '1'); });
      JUDGEMENT.forEach((_, k) => {
        const x = COLS[k];
        put(agents[k], x, TEAM_ROWS[0], 1, true);
        const team = people.slice(k * per, (k + 1) * per);
        put(team[0], x, TEAM_ROWS[2], 1);
        team.slice(1).forEach((p, j, a) => put(p, x + (j - (a.length - 1) / 2) * 26, TEAM_ROWS[3], 0.55));
      });
      later(() => M('.team').setAttribute('opacity', '1'), 1400);
      later(() => { const a = M('.arc'); a.setAttribute('opacity', '0.9'); a.style.strokeDashoffset = '0'; }, 1900);
      return 3400;
    },
    () => { world.style.opacity = '0.35'; M('.team').setAttribute('opacity', '0'); M('.arc').setAttribute('opacity', '0.3'); return 900; },
  ];

  const render = (s: (typeof c.screens)[number]) => {
    text.innerHTML = `<h2>${esc(s.headline)}</h2>`
      + ('line' in s && s.line ? `<p>${esc(s.line)}${'source' in s && s.source ? `<span class="source">${esc(s.source)}</span>` : ''}</p>` : '')
      + ('list' in s && s.list ? `<ol>${s.list.map((l, i) => `<li><b>${i + 1}</b><span>${esc(l)}</span></li>`).join('')}</ol>` : '');
  };
  const wordCount = (s: (typeof c.screens)[number]) => Object.values(s).flat().join(' ').trim().split(/\s+/).length;

  const hold = (ms: number) => {
    clearTimeout(adv); holdLeft = ms; holdStart = performance.now();
    if (ms && !paused) adv = window.setTimeout(() => go(beat + 1), ms);
  };
  const go = (n: number) => {
    stop(); beat = n;
    (window as any).track?.('cue_screen', { screen: n + 1 });
    text.classList.add('hidden'); text.innerHTML = ''; cta.classList.remove('shown');
    const move = pictures[n]();
    [...progress.children].forEach((e, i) => e.classList.toggle('done', i <= n));
    position.textContent = c.controls.position.replace('{n}', String(n + 1)).replace('{total}', String(total));
    back.style.visibility = n ? 'visible' : 'hidden';
    next.innerHTML = `${esc(n < total - 1 ? c.controls.next : c.controls.replay)} <span aria-hidden="true">→</span>`;
    later(() => {
      const s = c.screens[n];
      render(s); text.classList.remove('hidden');
      if (n === total - 1) cta.classList.add('shown');
      holdLeft = 0;
      hold(n < total - 1 ? SETTLE_MS + wordCount(s) * MS_PER_WORD + 600 : 0);
    }, move);
  };
  const setPause = (p: boolean) => {
    paused = p; pause.textContent = p ? c.controls.play : c.controls.pause; pause.setAttribute('aria-pressed', String(p));
    if (p) { holdLeft = Math.max(0, holdLeft - (performance.now() - holdStart)); clearTimeout(adv); }
    else if (beat < total - 1 && holdLeft) hold(Math.max(1500, holdLeft));
  };

  const startNoise = () => {
    if (phase !== 'idle' || !armed) return;
    opener = document.activeElement as HTMLElement | null;
    hint?.classList.remove('on');
    (window as any).track?.('cue_played', { via: byKey ? 'button' : 'hover' });
    set('noise'); noise.style.opacity = '1'; noise.innerHTML = ''; frags = [];
    const vw = window.innerWidth, vh = window.innerHeight, count = Math.round(NOISE_N * Math.min(1.6, (vw * vh) / (STAGE_W * STAGE_H)));
    const t0 = performance.now(); let made = 0;
    const tick = (now: number) => {
      const t = reduced ? 1 : Math.min(1, (now - t0) / NOISE_MS), want = Math.floor(count * t);
      while (made < want) {
        const i = made++, k = i % 9, x = 16 + Math.random() * (vw - 32), y = 80 + Math.random() * (vh - 100);
        const e = document.createElement('span');
        e.className = k < 5 ? 'm' : k < 8 ? 's' : 'l';
        e.textContent = c.fragments[(i * 7) % c.fragments.length];
        e.style.transform = `translate(${x}px,${y}px)`;
        noise.appendChild(e); frags.push({ x, y, e });
      }
      if (t < 1) raf = requestAnimationFrame(tick); else clarity();
    };
    raf = requestAnimationFrame(tick);
  };
  const cancel = () => { stop(); set('idle'); window.setTimeout(() => { if (phase === 'idle') noise.innerHTML = ''; }, 800); };
  const clarity = () => {
    set('clarity');
    document.documentElement.classList.add('story-open');
    dl.classList.add('now');
    for (let i = 0; i < DOTS; i++) {
      const f = frags[i % Math.max(1, frags.length)];
      if (f) put(i, (f.x + f.e.offsetWidth / 2 - ox) / scale, (f.y + 10 - oy) / scale, 0, false, 0.6);
    }
    void dl.offsetWidth; dl.classList.remove('now');
    next.focus();
    go(0);
  };
  const shut = () => {
    (window as any).track?.('cue_closed', { at_screen: beat + 1 });
    stop(); set('idle'); setPause(false);
    text.classList.add('hidden'); text.innerHTML = ''; cta.classList.remove('shown');
    band.style.opacity = '0'; pages.style.opacity = '0'; pages.classList.remove('gone'); noise.style.opacity = '0';
    dots.forEach((d) => { d.style.opacity = '0'; });
    world.style.transition = 'none'; world.style.transform = 'none'; world.style.opacity = '1'; drawMap();
    window.setTimeout(() => { world.style.transition = ''; if (phase === 'idle') noise.innerHTML = ''; }, 800);
    document.documentElement.classList.remove('story-open');
    if (byKey && opener) opener.focus(); else armed = false;
    byKey = false;
  };

  const onEnter = () => { clearTimeout(dwell); if (phase === 'idle') hint?.classList.add('on'); dwell = window.setTimeout(startNoise, DWELL_MS); };
  const onLeave = () => { clearTimeout(dwell); hint?.classList.remove('on'); if (phase !== 'clarity') armed = true; if (phase === 'noise' && !byKey) cancel(); };
  const onStart = () => { byKey = true; armed = true; startNoise(); };
  const onKey = (e: KeyboardEvent) => {
    if (phase === 'idle') return;
    if (e.key === 'Escape') { shut(); return; }
    if (phase !== 'clarity') return;
    const tag = (e.target as HTMLElement).tagName;
    if (e.key === 'ArrowRight' && beat < total - 1) { e.preventDefault(); go(beat + 1); }
    else if (e.key === 'ArrowLeft' && beat > 0) { e.preventDefault(); go(beat - 1); }
    else if (e.key === ' ' && tag !== 'BUTTON' && tag !== 'A') { e.preventDefault(); setPause(!paused); }
    else if (e.key === 'Tab') {
      const f = [...root.querySelectorAll<HTMLElement>('button, a')].filter((x) => x.offsetParent && getComputedStyle(x).visibility !== 'hidden');
      const i = f.indexOf(document.activeElement as HTMLElement);
      e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length]?.focus();
    }
  };
  const onBack = () => { if (beat > 0) go(beat - 1); };
  const onNext = () => go(beat < total - 1 ? beat + 1 : 0);
  const onPause = () => setPause(!paused);

  trigger.addEventListener('mouseenter', onEnter);
  trigger.addEventListener('mouseleave', onLeave);
  startBtn.addEventListener('click', onStart);
  document.addEventListener('keydown', onKey);
  back.addEventListener('click', onBack);
  next.addEventListener('click', onNext);
  pause.addEventListener('click', onPause);
  close.addEventListener('click', shut);
  root.tabIndex = -1;
  set('idle');
  if (preview) { set('clarity'); setPause(true); go(Math.min(total, Math.max(1, preview)) - 1); }

  return () => {
    stop(); clearTimeout(dwell);
    document.documentElement.classList.remove('story-open');
    window.removeEventListener('resize', fit);
    trigger.removeEventListener('mouseenter', onEnter);
    trigger.removeEventListener('mouseleave', onLeave);
    startBtn.removeEventListener('click', onStart);
    document.removeEventListener('keydown', onKey);
    back.removeEventListener('click', onBack);
    next.removeEventListener('click', onNext);
    pause.removeEventListener('click', onPause);
    close.removeEventListener('click', shut);
  };
}
