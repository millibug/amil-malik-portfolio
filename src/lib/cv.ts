import identity from '../../content/identity.json';
import { load } from './content';

/** The CV link appears across the site only once Amil has approved content/cv.md (status: approved). */
export const cv = load('cv').meta.status === 'approved' ? identity.cv : undefined;
