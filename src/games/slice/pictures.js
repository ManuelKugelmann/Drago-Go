// "Obstsalat": the painted fruit and the bowl (public/art/slice/). What is not there is drawn by fruit.js.
import { artPath } from '../../art.js';
import { letGo, unpacked } from '../../unpacked.js';
import { KINDS } from './fruit.js';

/** most: so many pixels across one of them is seen. -> a promise of { apple, 'apple-cut', ..., 'bowl-back', 'bowl-front' }, without those that are missing */
export async function fetchPictures(most) {
    const names = [...KINDS.flatMap((kind) => [kind, `${kind}-cut`]), 'bowl-back', 'bowl-front'];
    const found = await Promise.all(names.map((name) => unpacked(artPath(`slice/${name}`), name.startsWith('bowl') ? Infinity : most).catch(() => null)));
    return Object.fromEntries(names.map((name, i) => [name, found[i]]).filter(([, picture]) => picture));
}

export const dropPictures = (pictures) => Object.values(pictures).forEach(letGo);
