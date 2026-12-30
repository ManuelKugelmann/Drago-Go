// What the child has in its basket besides berries: for each kind of dragon the thing it likes best (data/foods.js). Stored under `treats` as { [food id]: how many }. Pure.
import { AT_HOME, FOODS } from '../data/foods.js';

/** So many of one kind fit into the basket. */
export const MOST_TREATS = 9;
/** At so many bushes out of a hundred something else lies beside the berries, and so often of a hundred it is something one of the child's own dragons likes. */
const FOUND = 65, FOR_MINE = 60;

const sound = (many) => (Number.isInteger(many) && many > 0 ? Math.min(MOST_TREATS, many) : 0);
/** The stored book in a sound shape, whatever was stored: only what there is something of. */
export const treatsOf = (stored) => Object.fromEntries(Object.keys(FOODS).map((id) => [id, sound(stored?.[id])]).filter(([, many]) => many));

/** What this category of dragons likes best, or null. */
export const favouriteOf = (category) => Object.keys(FOODS).find((id) => FOODS[id].likes === category) ?? null;

export const addTreat = (stored, id) => (FOODS[id] ? treatsOf({ ...treatsOf(stored), [id]: (treatsOf(stored)[id] ?? 0) + 1 }) : treatsOf(stored));
export const useTreat = (stored, id) => treatsOf({ ...treatsOf(stored), [id]: (treatsOf(stored)[id] ?? 0) - 1 });

/** What is found beside the berries of a bush, or null. random() -> 0..1; categories: of the child's own dragons */
export function foundAt(random, categories) {
    if (random() * 100 >= FOUND) return null;
    const mine = [...new Set(categories)].map(favouriteOf).filter(Boolean), all = mine.length && random() * 100 < FOR_MINE ? mine : Object.keys(FOODS).filter((id) => !AT_HOME.includes(id));
    return all[Math.min(all.length - 1, Math.floor(random() * all.length))];
}

/** What lies beside the basket on the map, at most so many things: first what there is most of; what grows for the kitchen stays at home. -> ids, always in the same order */
export function besideBasket(stored, most) {
    const have = treatsOf(stored), ids = Object.keys(have).filter((id) => !AT_HOME.includes(id));
    const chosen = new Set([...ids].sort((a, b) => have[b] - have[a]).slice(0, most));
    return ids.filter((id) => chosen.has(id));
}
