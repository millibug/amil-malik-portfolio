import type { APIRoute } from 'astro';
import { routes } from '../lib/routes';
import identity from '../../content/identity.json';

export const GET: APIRoute = ({ site }) => new Response(
  `# ${identity.name}, ${identity.title}\n\n> ${identity.headline} ${identity.sector}. ${identity.location}.\n\n## Pages\n${routes().map((r) => `- [${r.path === '/' ? 'Home' : r.title}](${new URL(r.path, site).href}): ${r.description}`).join('\n')}\n`,
);
