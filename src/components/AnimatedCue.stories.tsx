import type { Meta, StoryObj } from '@storybook/react-vite';
import { AnimatedCue } from './AnimatedCue';
import identity from '../../content/identity.json';
import cue from '../../content/cue.json';

const meta: Meta<typeof AnimatedCue> = {
  title: 'Hero/Animated Cue', component: AnimatedCue,
  args: { headline: identity.headline, cueWord: identity.cueWord, name: identity.name, title: identity.title, cv: identity.cv, content: cue },
};
export default meta;

export const Live: StoryObj<typeof AnimatedCue> = {};
export const ScreenProblem: StoryObj<typeof AnimatedCue> = { args: { preview: 1 } };
export const ScreenJudgement: StoryObj<typeof AnimatedCue> = { args: { preview: 2 } };
export const ScreenDesign: StoryObj<typeof AnimatedCue> = { args: { preview: 3 } };
export const ScreenTeam: StoryObj<typeof AnimatedCue> = { args: { preview: 4 } };
export const ScreenValue: StoryObj<typeof AnimatedCue> = { args: { preview: 5 } };
export const ReducedMotion: StoryObj<typeof AnimatedCue> = { args: { reducedMotion: true } };
export const PhoneStatic: StoryObj<typeof AnimatedCue> = { globals: { viewport: { value: 'phone' } } };
