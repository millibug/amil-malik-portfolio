import './FitStrip.css';

type Props = {
  name: string; title: string; sector: string; location: string; availability: string;
  cv?: { label: string; href: string };
  /** Tracking tag carried on the CV link as ?src= */
  src?: string;
};

export function FitStrip({ name, title, sector, location, availability, cv, src }: Props) {
  const href = cv && (src ? `${cv.href}${cv.href.includes('?') ? '&' : '?'}src=${encodeURIComponent(src)}` : cv.href);
  return (
    <header className="fit-strip">
      <p className="title fit-strip-name">{name} <span aria-hidden="true">· </span><span>{title}</span></p>
      <p className="label fit-strip-fact">{sector}</p>
      <p className="label fit-strip-fact">{location} · {availability}</p>
      {cv && <a className="body-s fit-strip-cv" href={href}>{cv.label} <span aria-hidden="true">→</span></a>}
    </header>
  );
}
