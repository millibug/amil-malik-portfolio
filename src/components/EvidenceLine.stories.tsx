import type { Meta, StoryObj } from '@storybook/react-vite';
import { EvidenceLine } from './EvidenceLine';
import samples from '../../content/component-samples.json';

const meta: Meta<typeof EvidenceLine> = { title: 'Components/EvidenceLine', component: EvidenceLine, args: samples.underwriting };
export default meta;

export const WithOutcome: StoryObj<typeof EvidenceLine> = {};
export const FactsOnly: StoryObj<typeof EvidenceLine> = { args: samples.kernel.evidence };
