// Loads the painted sheets (public/art/dragons/), only when a dragon of that species is to be seen. Unpacked, the
// pictures of one species take 8 MB, so only those of the species seen last stay ready; the browser keeps the files.
import { DRESSING } from '../../data/dragonDressing.js';
import { BOXES, RIGGED } from '../../data/dragonArt.js';
import { createShelf } from '../../shelf.js';
import { sizeOf, unpacked } from '../../unpacked.js';
import { recolourHorns } from './colours.js';
import { giveRelief, hasRelief } from './rig/relief.js';
import { drawerReady } from './rig/tool.js';
import { VIEW } from './views.js';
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

const formed = new WeakMap(); // painting -> a promise: its heights are there, or cannot be had
const STANDS = 0.4; // height of the standing dragon, share of the sheet's
/** The heights of a painting (rig/relief.js), for a dragon whose element shapes its skin. -> a promise of what was given */
async function withForms({ species, look }, kind, painting, tall, given = painting) {
    if (!painting || !hasRelief(look)) return given;
    if (!formed.has(painting)) formed.set(painting, unpacked(address(`relief/${kind}/${species}.webp`)).then((heights) => giveRelief(painting, heights, tall), () => { formed.delete(painting); }));
    await formed.get(painting);
    return given;
}

/** The strip with the other views of this dragon's species (views.js): a promise of the image, null where there is none. */
export function turnsOf(dragon) {
    const { species } = dragon;
    if (!RIGGED.includes(species)) return Promise.resolve(null);
    const drawn = drawerReady(), loading = turns.get(species, () => unpacked(address(`turns/${species}.webp`)).catch(() => { turns.drop(species); return null; }));
    return Promise.all([loading, drawn]).then(([strip]) => withForms(dragon, 'turns', strip, VIEW.tall));
}

// Horns look as if they were the wearer's own.
function grown(image, species) {
    const canvas = document.createElement('canvas');
    [canvas.width, canvas.height] = sizeOf(image);
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(image, 0, 0);
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
    recolourHorns(pixels.data, species);
    ctx.putImageData(pixels, 0, 0);
    return canvas;
}

function pictureOf(thing, species) {
    const { grows = false } = DRESSING[thing], key = grows ? `${thing} ${species}` : thing;
    return dressing.get(key, () => unpacked(address(`worn/${thing}.webp`))
        .then((image) => ({ thing, image: grows ? grown(image, species) : image, grows }), () => { dressing.drop(key); return null; }));
}

/** What is laid on this dragon's head (worn.js): a promise of [{ thing, image, grows }], the lowest first. grows: it takes on all the colours the dragon has. */
export const dressingOf = (dragon) => Promise.all(wornBy(dragon).map((thing) => pictureOf(thing, dragon.species))).then((all) => all.filter(Boolean));

/** The parts on bones of this dragon's species, for a dragon that moves: a promise of { species, image, rig }, null where there are none. */
export function partsOf(dragon) {
    const { species } = dragon;
    if (!RIGGED.includes(species)) return Promise.resolve(null);
    const drawn = drawerReady();
    return rigs.get(species, () => Promise.all([unpacked(address(`rig/${species}.webp`)), fetch(address(`rig/${species}.json`)).then((answer) => answer.json())])
        .then(([image, rig]) => ({ species, image, rig }), () => { rigs.drop(species); return null; })).then(async (parts) => {
        await drawn;
        if (!parts || !hasRelief(dragon.look)) return parts;
        const { box, size, parts: { body } } = parts.rig, sheet = sheetOf(dragon);
        await sheet.ready;
        await withForms(dragon, 'cells', sheet.image, STANDS);
        return withForms(dragon, 'rig', parts.image, ((box[3] - box[1]) * body.from[3]) / body.size[1] / size[1], parts);
    });
}
