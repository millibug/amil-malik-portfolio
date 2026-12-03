import type { Meta, StoryObj } from '@storybook/react-vite';
import { AnimatedCue } from './AnimatedCue';
import identity from '../../content/identity.json';
import cue from '../../content/cue.json';

const meta: Meta<typeof AnimatedCue> = { title: 'Hero/Animated Cue', component: AnimatedCue, args: { headline: identity.headline, cueWord: identity.cueWord, content: cue } };
export default meta;

export const Live: StoryObj<typeof AnimatedCue> = {};
export const Flood: StoryObj<typeof AnimatedCue> = { args: { preview: 'flood', reducedMotion: false } };
export const Clarity: StoryObj<typeof AnimatedCue> = { args: { preview: 'clarity' } };
export const ReducedMotion: StoryObj<typeof AnimatedCue> = { args: { reducedMotion: true } };
export const PhoneStatic: StoryObj<typeof AnimatedCue> = { globals: { viewport: { value: 'phone' } } };
