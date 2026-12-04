import { existsSync } from 'node:fs';
import identity from '../../content/identity.json';

/** The CV link appears only once the approved PDF is in public/, so nothing leads to a missing file. */
export const cv = existsSync(`${process.cwd()}/public${identity.cv.href}`) ? identity.cv : undefined;
