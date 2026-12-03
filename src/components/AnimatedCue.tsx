import { useEffect, useState, useSyncExternalStore } from 'react';
import './AnimatedCue.css';
import { withCue } from './Cue';

/** Desktop only: phones and tablets get the static headline. Keep in step with AnimatedCue.css. */
const DESKTOP = '(min-width: 768px) and (hover: hover) and (pointer: fine)';
const REDUCED = '(prefers-reduced-motion: reduce)';
const FLOOD_MS = 1200;
const FRAGMENT_COUNT = 18;

function useMedia(query: string) {
  return useSyncExternalStore(
    (notify) => { const m = window.matchMedia(query); m.addEventListener('change', notify); return () => m.removeEventListener('change', notify); },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

type Phase = 'rest' | 'flood' | 'clarity';

export type AnimatedCueProps = {
  headline: string; cueWord: string;
  content: {
    groupLabel: string; fragments: string[]; eyebrow: string; question: string;
    evidence: string; evidenceCueWord: string; line: string; link?: { label: string; href: string };
  };
  /** For Storybook: freeze a state, or force reduced motion. */
  preview?: Exclude<Phase, 'rest'>;
  reducedMotion?: boolean;
};

export function AnimatedCue({ headline, cueWord, content, preview, reducedMotion }: AnimatedCueProps) {
  const desktop = useMedia(DESKTOP);
  const systemReduced = useMedia(REDUCED);
  const reduced = reducedMotion ?? systemReduced;
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [settled, setSettled] = useState(false);

  const active = desktop && (hovered || focused) && !dismissed;
  const phase: Phase = !desktop ? 'rest' : preview ?? (!active ? 'rest' : reduced || settled ? 'clarity' : 'flood');

  useEffect(() => {
    if (!active) { setSettled(false); return; }
    const timer = setTimeout(() => setSettled(true), FLOOD_MS);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setDismissed(true); };
    window.addEventListener('keydown', onKey);
    return () => { clearTimeout(timer); window.removeEventListener('keydown', onKey); };
  }, [active]);

  useEffect(() => { if (!hovered && !focused) setDismissed(false); }, [hovered, focused]);

  if (!desktop) {
    return <div className="animated-cue"><h1 className="animated-cue-headline">{withCue(headline, cueWord)}</h1></div>;
  }

  return (
    <div
      className="animated-cue" data-phase={phase} data-reduced={reduced || undefined}
      role="group" aria-label={content.groupLabel} tabIndex={0}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
      onMouseDown={(e) => { if (!(e.target as HTMLElement).closest('a')) e.preventDefault(); }}
      onFocus={(e) => { setFocused(true); if ((e.target as HTMLElement).tagName === 'A') setSettled(true); }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}
    >
      <h1 className="animated-cue-headline">{withCue(headline, cueWord)}</h1>
      {!reduced && (
        <div className="animated-cue-flood data" aria-hidden="true">
          {Array.from({ length: FRAGMENT_COUNT }, (_, i) => (
            <span key={i} style={{ transitionDelay: phase === 'flood' ? `${i * 55}ms` : '0ms', marginLeft: `${(i * 37) % 56}px` }}>
              {content.fragments[(i * 5 + Math.floor(i / content.fragments.length)) % content.fragments.length]}
            </span>
          ))}
        </div>
      )}
      <div className="animated-cue-clarity">
        <p className="label">{content.eyebrow}</p>
        <p className="heading">{content.question}</p>
        <p className="body">{withCue(content.evidence, content.evidenceCueWord)}</p>
        <p className="body animated-cue-line">{content.line}</p>
        {content.link && <a className="body-s" href={content.link.href}>{content.link.label} <span aria-hidden="true">→</span></a>}
      </div>
    </div>
  );
}
