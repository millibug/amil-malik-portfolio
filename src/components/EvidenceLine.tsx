import './EvidenceLine.css';

export type Evidence = { index?: string; facts: string[]; outcome?: string };

export function EvidenceLine({ index, facts, outcome }: Evidence) {
  return (
    <div className="evidence">
      <p className="label evidence-facts">
        {index && <span>[ {index} ]</span>}
        {facts.map((f) => <span key={f}>{f}</span>)}
      </p>
      {outcome && <p className="label evidence-outcome"><span aria-hidden="true">→ </span>{outcome}</p>}
    </div>
  );
}
