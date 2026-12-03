import type { Meta, StoryObj } from '@storybook/react-vite';
import { FitStrip } from './FitStrip';
import identity from '../../content/identity.json';

const meta: Meta<typeof FitStrip> = { title: 'Components/FitStrip', component: FitStrip, args: { ...identity, src: 'storybook' } };
export default meta;

export const Laptop: StoryObj<typeof FitStrip> = {};
export const Phone: StoryObj<typeof FitStrip> = { globals: { viewport: { value: 'phone' } } };
