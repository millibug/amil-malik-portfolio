import './Cue.css';
import { withCue } from './Cue';

/** A page headline with its one highlighted cue word. */
export function Title({ text, cueWord }: { text: string; cueWord?: string }) {
  return <h1 className="page-title">{withCue(text, cueWord)}</h1>;
}
