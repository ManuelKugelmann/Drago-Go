// Earning stars on this device.
import { load, update } from '../storage/storage.js';
import { earningWith, validStars } from './stars.js';

/** earnStars('task' | 'game' | 'dragon' | 'sights' | ...: a reason of STARS_FOR) -> Promise<number of stars added>. */
export const earnStars = earningWith({ update });

/** Adds so many stars that were counted elsewhere: the money left after a day on the market (market/deals.js). */
export const addStars = (many) => update('stars', 0, (stars) => validStars(stars) + validStars(many));

/** All stars earned so far. */
export const earnedStars = async () => validStars(await load('stars', 0));
