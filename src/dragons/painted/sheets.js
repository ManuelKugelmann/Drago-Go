// Loads the painted sheets (public/art/dragons/), each once and only when a dragon of that species is to be seen.
import { BOXES, RIGGED } from '../../data/dragonArt.js';

const sheets = new Map(); // species -> { image, state: 'loading' | 'ready' | 'failed', ready: Promise<boolean> }

/** Whether this dragon has a painting. */
export const isPainted = (dragon) => Object.hasOwn(BOXES, dragon.species);

/** -> { image, state, ready } of a painted dragon; the first call starts loading. `ready` tells whether it worked. */
export function sheetOf(dragon) {
    let sheet = sheets.get(dragon.species);
    if (!sheet) {
        const image = new Image();
        image.src = `${import.meta.env.BASE_URL}art/dragons/${dragon.species}.webp`;
        sheet = { image, state: 'loading' };
        sheet.ready = image.decode().then(() => true, () => false).then((worked) => {
            sheet.state = worked ? 'ready' : 'failed';
            if (!worked) sheets.delete(dragon.species); // the next dragon of the species tries again
            return worked;
        });
        sheets.set(dragon.species, sheet);
    }
    return sheet;
}

const turns = new Map(); // species -> Promise of an image or null

/** The strip with the other views of this dragon's species (views.js): a promise of the image, null where there is none. */
export function turnsOf({ species }) {
    if (!RIGGED.includes(species)) return Promise.resolve(null);
    let strip = turns.get(species);
    if (!strip) {
        const image = new Image();
        image.src = `${import.meta.env.BASE_URL}art/dragons/turns/${species}.webp`;
        strip = image.decode().then(() => image, () => { turns.delete(species); return null; });
        turns.set(species, strip);
    }
    return strip;
}

const rigs = new Map(); // species -> Promise of { image, rig } or null

/** The parts on bones of this dragon's species, for a dragon that moves: a promise of { image, rig }, null where there are none. */
export function partsOf({ species }) {
    if (!RIGGED.includes(species)) return Promise.resolve(null);
    let parts = rigs.get(species);
    if (!parts) {
        const image = new Image(), address = `${import.meta.env.BASE_URL}art/dragons/rig/${species}`;
        image.src = `${address}.webp`;
        parts = Promise.all([image.decode(), fetch(`${address}.json`).then((answer) => answer.json())]).then(([, rig]) => ({ image, rig }), () => { rigs.delete(species); return null; });
        rigs.set(species, parts);
    }
    return parts;
}
