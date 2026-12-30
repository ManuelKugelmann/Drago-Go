// What of the game a child knows already, and what a dragon shows it next. Pure. known: ids of data/unlocks.js, as stored.
import { UNLOCKS } from '../data/unlocks.js';

const ALL = UNLOCKS.map(({ id }) => id);

/** What is known when the game starts. stored: null before the game kept it. begun: the child had stars or a dragon by then. Whoever has played before knows everything: nothing a child has is taken away. */
export const knownAt = (stored, begun) => (Array.isArray(stored) ? ALL.filter((id) => stored.includes(id)) : begun ? [...ALL] : []);

/** Whether a thing is open; what has no place in the order always is. */
export const isOpen = (known, id) => !ALL.includes(id) || known.includes(id);

/** The one thing that is to be shown now, there: the first in the order for which there are stars enough. Things of the other place do not hold it up. -> of UNLOCKS, or null */
export const nextToShow = (known, stars, where) => UNLOCKS.find((one) => one.where === where && one.stars <= stars && !known.includes(one.id)) ?? null;

/** known after a thing has been shown. */
export const shown = (known, id) => ALL.filter((one) => one === id || known.includes(one));

/** Rooms of the home that are still shut. -> Set of their ids */
export const shutRooms = (known) => new Set(UNLOCKS.filter(({ id, room }) => room && !known.includes(id)).map(({ room }) => room));
