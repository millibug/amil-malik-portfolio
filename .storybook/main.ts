import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  // Listed in sidebar order; the last pattern picks up anything new.
  stories: ['../src/components/Foundations.stories.tsx', '../src/components/{CaseCard,Cue,EvidenceLine,FitStrip,WhyNote}.stories.tsx', '../src/**/*.stories.tsx'],
  framework: '@storybook/react-vite',
  staticDirs: [{ from: '../public/images', to: '/images' }],
  core: { disableTelemetry: true },
};
export default config;
