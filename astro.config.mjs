import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
export default defineConfig({ site: 'https://www.amiljmalik.com', output: 'static', integrations: [react()] });
