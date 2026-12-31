// What of the game a child knows already, and what a dragon shows it next. Pure.
// known: ids of data/unlocks.js in their order, or null: the child has everything. Whoever has played before there was this order has no mark of it in the save, so nothing a child has is taken away.
import { DISCOVERIES } from '../data/base.js';
import { UNLOCKS } from '../data/unlocks.js';

const only = (ids) => UNLOCKS.map(({ id }) => id).filter((id) => ids.includes(id));

/** known, out of what is stored. */
export const knownOf = (stored) => (Array.isArray(stored) ? only(stored) : null);

/** What is stored when a child is asked its class for the first time: from now on it meets one thing after the other. Whoever has a dragon or a star has played before; a mark that is there stays. */
export const beginWith = (stored, friends, stars) => (stored === null && !friends.length && !stars ? [] : stored);

/** Whether a thing can be used. done: of the stored home (base/rules.js): what lies behind stones is open when they are cleared away. */
export const isOpen = (known, done, id) => known === null || (DISCOVERIES.some((one) => one.id === id) ? Boolean(done[id]) : known.includes(id) || Boolean(done[UNLOCKS.find((one) => one.id === id)?.with]));

/** The one thing that is to be shown now, there: the first in the order for which there are stars enough. What belongs to the other place does not hold it up, nor what is open already (done: as above). -> of UNLOCKS, or null */
export const nextToShow = (known, stars, where, done = {}) => (known === null ? null : UNLOCKS.find((one) => one.where === where && one.stars <= stars && !known.includes(one.id) && !isOpen(known, done, one.id)) ?? null);

/** known after a thing has been shown. */
export const withShown = (known, id) => (known === null ? null : only([...known, id]));

/** What can be reached on a day (quests/watch.js), without what the child does not know yet. open(id) -> isOpen() */
export const reachable = (possible, open) => ({ ...possible, field: possible.field && open('garden'), ripe: possible.ripe && open('garden'), market: open('market'), library: open('library'), sea: open('sea') });
