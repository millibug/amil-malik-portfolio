import { load } from './content';
import site from '../../content/site.json';

/** Every page that search engines may index. Briefs are deliberately left out. */
export const routes = () => [
  load('home'), ...site.cases.map((c) => load(`work/${c.slug}`)), load('how-i-built-this'), load('things-im-building'), load('cv'),
].map((d) => ({ path: d.meta.page, title: d.title, description: d.meta.description }));
