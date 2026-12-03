import './WhyNote.css';

export function WhyNote({ children, label = 'Why' }: { children: string; label?: string }) {
  return (
    <div className="why-note">
      <p className="label why-note-label">{label}</p>
      <p className="why">{children}</p>
    </div>
  );
}
