import type { Meta, StoryObj } from '@storybook/react-vite';
import { CaseCard } from './CaseCard';
import samples from '../../content/component-samples.json';

const meta: Meta<typeof CaseCard> = {
  title: 'Components/CaseCard', component: CaseCard, args: samples.kernel,
  decorators: [(Story) => <div className="sb-narrow"><Story /></div>],
};
export default meta;

export const OnHome: StoryObj<typeof CaseCard> = {};
export const WithHighlight: StoryObj<typeof CaseCard> = { args: { markCue: true } };
export const FactsOnly: StoryObj<typeof CaseCard> = { args: { evidence: samples.underwriting, title: samples.kernel.title, image: undefined, chose: undefined, dropped: undefined, href: undefined } };
export const Phone: StoryObj<typeof CaseCard> = { globals: { viewport: { value: 'phone' } } };
