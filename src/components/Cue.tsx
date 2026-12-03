import './Cue.css';

type Props = { children: string; mark?: boolean };

/** The word that names the decision. Only one marked word per screen; pass mark={false} elsewhere. */
export function Cue({ children, mark = true }: Props) {
  return <span className={mark ? 'cue-word cue-highlight' : 'cue-word'}>{children}</span>;
}

/** Wraps the first occurrence of `word` in `text` with a Cue. */
export function withCue(text: string, word?: string, mark = true) {
  const at = word ? text.indexOf(word) : -1;
  if (!word || at < 0) return text;
  return (<>{text.slice(0, at)}<Cue mark={mark}>{word}</Cue>{text.slice(at + word.length)}</>);
}
