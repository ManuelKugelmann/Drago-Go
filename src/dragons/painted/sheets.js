// Loads the painted sheets (public/art/dragons/), only when a dragon of that species is to be seen. Unpacked, the
// pictures of one species take 8 MB, so only those of the species seen last stay ready; the browser keeps the files.
import { BOXES, RIGGED } from '../../data/dragonArt.js';
import { createShelf } from '../../shelf.js';
import { unpacked } from '../../unpacked.js';
import { wornBy } from './worn.js';

const KEPT = 8; // species
const sheets = createShelf(KEPT), turns = createShelf(KEPT), rigs = createShelf(KEPT), dressing = createShelf(KEPT);
const address = (path) => `${import.meta.env.BASE_URL}art/dragons/${path}`;

/** Whether this dragon has a painting. */
export const isPainted = (dragon) => Object.hasOwn(BOXES, dragon.species);

/** -> { image, state: 'loading' | 'ready' | 'failed', ready } of a painted dragon; the first call starts loading. `ready` tells whether it worked, `image` is there from then on. */
export function sheetOf({ species }) {
    return sheets.get(species, () => {
        const sheet = { image: null, state: 'loading' };
        sheet.ready = unpacked(address(`${species}.webp`)).then((image) => {
            Object.assign(sheet, { image, state: 'ready' });
            return true;
        }, () => {
            sheet.state = 'failed';
            sheets.drop(species); // the next dragon of the species tries again
            return false;
        });
        return sheet;
    });
}

/** The strip with the other views of this dragon's species (views.js): a promise of the image, null where there is none. */
export function turnsOf({ species }) {
    if (!RIGGED.includes(species)) return Promise.resolve(null);
    return turns.get(species, () => unpacked(address(`turns/${species}.webp`)).catch(() => { turns.drop(species); return null; }));
}

/** What this dragon wears (worn.js): a promise of { thing, image }, null for nothing. */
export function dressingOf(dragon) {
    const thing = wornBy(dragon);
    if (!thing) return Promise.resolve(null);
    return dressing.get(thing, () => unpacked(address(`worn/${thing}.webp`)).then((image) => ({ thing, image }), () => { dressing.drop(thing); return null; }));
}

/** The parts on bones of this dragon's species, for a dragon that moves: a promise of { species, image, rig }, null where there are none. */
export function partsOf({ species }) {
    if (!RIGGED.includes(species)) return Promise.resolve(null);
    return rigs.get(species, () => Promise.all([unpacked(address(`rig/${species}.webp`)), fetch(address(`rig/${species}.json`)).then((answer) => answer.json())])
        .then(([image, rig]) => ({ species, image, rig }), () => { rigs.drop(species); return null; }));
}
