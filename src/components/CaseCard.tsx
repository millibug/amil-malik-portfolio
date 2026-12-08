import './CaseCard.css';
import { withCue } from './Cue';
import { EvidenceLine, type Evidence } from './EvidenceLine';

export type CaseCardProps = {
  evidence: Evidence; title: string; cueWord?: string;
  /** Highlight stroke under the cue word. Off on pages that already carry one, such as home. */
  markCue?: boolean;
  image?: { src: string; alt: string };
  /** The result, shown large under the title: "3 hrs → 15 min" and a short note. */
  result?: { figure: string; note?: string };
  chose?: string; dropped?: string; href?: string;
  /** Shown in the well until a screenshot exists. */
  placeholder?: string;
  /** Links along the foot, such as the live build. The whole card still opens the case. */
  links?: { label: string; href: string }[];
};

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Five slots in a fixed order, so cards in a row line up even when their text differs in length. */
export function CaseCard({ evidence, title, cueWord, markCue = false, image, result, chose, dropped, href, placeholder, links }: CaseCardProps) {
  const heading = withCue(title, cueWord, markCue);
  return (
    <article className="case-card">
      <EvidenceLine {...evidence} />
      <h3 className="title">{href ? <a href={href}>{heading}</a> : heading}</h3>
      <div className="case-card-result">
        {result && <><p className="figure">{result.figure}</p>{result.note && <p className="body-s case-card-note">{result.note}</p>}</>}
        {!result && chose && <p className="case-card-chose">{capital(chose)}</p>}
        {!result && dropped && <p className="body-s case-card-dropped"><s>Dropped: {dropped}</s></p>}
      </div>
      {image && <div className="case-card-well"><img src={image.src} alt={image.alt} loading="lazy" /></div>}
      {!image && placeholder && <div className="case-card-well case-card-empty label">{placeholder}</div>}
      {!image && !placeholder && <div aria-hidden="true" />}
      {links ? (
        <p className="body-s case-card-links">
          {links.map((l) => <a key={l.label} href={l.href}>{l.label} <span aria-hidden="true">→</span></a>)}
        </p>
      ) : <div aria-hidden="true" />}
    </article>
  );
}
