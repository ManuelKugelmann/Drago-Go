// What a child knows of the game, with a store: the order of data/unlocks.js. Key `unlocks`: ids of what has been shown; only a child that began with the order has it, every player their own.
import { homeNow } from '../base/rules.js';
import { beginWith, isOpen, knownOf, withShown } from './rules.js';

const KEY = 'unlocks';

/**
 * store: { load, update } as in storage/store.js. all: everything is open, whatever is stored; anew: it goes through the order from the beginning. Both leave the save as it is.
 * -> { beginOrder(): a child is asked its class for the first time, knownNow() -> ids of data/unlocks.js or null: everything, keepShown(id): a thing has been shown and stays,
 *      whatIsOpen() -> open(id): whether this can be used now, of data/unlocks.js or DISCOVERIES (data/base.js) }
 */
export function createOrder({ load, update }, { all = false, anew = false } = {}) {
    let tried = anew ? [] : null;
    const knownNow = async () => tried ?? (all ? null : knownOf(await load(KEY, null)));
    return {
        knownNow,
        async beginOrder() {
            if (all || tried) return;
            const [friends, stars] = await Promise.all([load('friends', []), load('stars', 0)]);
            await update(KEY, null, (stored) => beginWith(stored, friends, stars));
        },
        async keepShown(id) {
            if (tried) tried = withShown(tried, id);
            else if (!all) await update(KEY, null, (stored) => withShown(knownOf(stored), id));
        },
        async whatIsOpen() {
            const [known, base] = await Promise.all([knownNow(), load('base', null)]), { done } = homeNow(base, known);
            return (id) => isOpen(known, done, id);
        },
    };
}
