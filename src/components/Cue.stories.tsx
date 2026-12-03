import type { Meta, StoryObj } from '@storybook/react-vite';
import { withCue } from './Cue';
import identity from '../../content/identity.json';
import samples from '../../content/component-samples.json';

const meta: Meta = { title: 'Components/Cue (highlight word)' };
export default meta;

export const Highlighted: StoryObj = { render: () => <p className="display-l">{withCue(identity.headline, identity.cueWord)}</p> };
export const ItalicOnly: StoryObj = { render: () => <p className="title">{withCue(samples.kernel.title, samples.kernel.cueWord, false)}</p> };
