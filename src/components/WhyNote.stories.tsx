import type { Meta, StoryObj } from '@storybook/react-vite';
import { WhyNote } from './WhyNote';
import samples from '../../content/component-samples.json';

const meta: Meta<typeof WhyNote> = { title: 'Components/WhyNote', component: WhyNote, args: { children: samples.kernel.why } };
export default meta;

export const Default: StoryObj<typeof WhyNote> = {};
