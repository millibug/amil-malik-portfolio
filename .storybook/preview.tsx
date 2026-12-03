import type { Preview } from '@storybook/react-vite';
import '../src/styles/tokens.css';
import '../src/styles/base.css';
import './preview.css';

const preview: Preview = {
  globalTypes: {
    theme: { description: 'Theme', toolbar: { title: 'Theme', icon: 'mirror', items: [{ value: 'ink', title: 'Ink' }, { value: 'paper', title: 'Paper' }], dynamicTitle: true } },
  },
  initialGlobals: { theme: 'ink' },
  parameters: {
    layout: 'fullscreen',
    viewport: { options: {
      phone: { name: 'Phone 375', styles: { width: '375px', height: '740px' } },
      laptop: { name: 'Laptop 1280', styles: { width: '1280px', height: '800px' } },
    } },
  },
  decorators: [(Story, context) => {
    document.documentElement.dataset.theme = context.globals.theme;
    return <div className="sb-canvas"><Story /></div>;
  }],
};
export default preview;
