import './CaseCard.css';
import { withCue } from './Cue';
import { EvidenceLine, type Evidence } from './EvidenceLine';

export type CaseCardProps = {
  evidence: Evidence; title: string; cueWord?: string;
  /** Highlight stroke under the cue word. Off on pages that already carry one, such as home. */
  markCue?: boolean;
  image?: { src: string; alt: string };
  chose?: string; dropped?: string; href?: string;
  /** Shown in the well until a screenshot exists. */
  placeholder?: string;
  /** Links along the foot, such as the live build. The whole card still opens the case. */
  links?: { label: string; href: string }[];
};

export function CaseCard({ evidence, title, cueWord, markCue = false, image, chose, dropped, href, placeholder, links }: CaseCardProps) {
  const heading = withCue(title, cueWord, markCue);
  return (
    <article className="case-card">
      <EvidenceLine {...evidence} />
      <h3 className="title">{href ? <a href={href}>{heading}</a> : heading}</h3>
      {image && <div className="case-card-well"><img src={image.src} alt={image.alt} loading="lazy" /></div>}
      {!image && placeholder && <div className="case-card-well case-card-empty label">{placeholder}</div>}
      {(chose || dropped) && (
        <div className="body-s case-card-choices">
          {chose && <p>Chose: {chose}</p>}
          {dropped && <p className="case-card-dropped"><s>Dropped: {dropped}</s></p>}
        </div>
      )}
      {links && (
        <p className="body-s case-card-links">
          {links.map((l) => <a key={l.label} href={l.href}>{l.label} <span aria-hidden="true">→</span></a>)}
        </p>
      )}
    </article>
  );
}
