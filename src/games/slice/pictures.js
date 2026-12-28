// "Obstsalat": the painted fruit and the bowl (public/art/slice/). What is not there is drawn by fruit.js.
import { artPath } from '../../art.js';
import { letGo, unpacked } from '../../unpacked.js';
import { GOODS } from '../../data/market.js';
import { OWN_KINDS } from './sim.js';

const DRAWN = ['nut']; // own harvest without a picture here: see LOOKS in fruit.js

// A piece of the child's own harvest has its picture among the things (GOODS[kind].art) and none of its cut: that is drawn.
const addressOf = (name) => artPath(OWN_KINDS.includes(name) ? GOODS[name].art : `slice/${name}`);

/** kinds: the fruit of this round (sim.js: run.pool). most: so many pixels across one of them is seen. -> a promise of { apple, 'apple-cut', ..., 'bowl-back', 'bowl-front' }, without those that are missing */
export async function fetchPictures(most, kinds) {
    const names = [...kinds.flatMap((kind) => (DRAWN.includes(kind) ? [] : OWN_KINDS.includes(kind) ? [kind] : [kind, `${kind}-cut`])), 'bowl-back', 'bowl-front'];
    const found = await Promise.all(names.map((name) => unpacked(addressOf(name), name.startsWith('bowl') ? Infinity : most).catch(() => null)));
    return Object.fromEntries(names.map((name, i) => [name, found[i]]).filter(([, picture]) => picture));
}

export const dropPictures = (pictures) => Object.values(pictures).forEach(letGo);
