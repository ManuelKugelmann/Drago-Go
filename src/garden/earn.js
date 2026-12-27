// Earning stars on this device.
import { load, update } from '../storage/storage.js';
import { earningWith, validStars } from './stars.js';

/** earnStars('task' | 'game' | 'dragon' | 'berries' | 'sights' | ...: a reason of STARS_FOR) -> Promise<number of stars added>. */
export const earnStars = earningWith({ update });

/** All stars earned so far. */
export const earnedStars = async () => validStars(await load('stars', 0));
