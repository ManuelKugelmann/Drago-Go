// Loads the painted sheets (public/art/dragons/), only when a dragon of that species is to be seen, and the one with its poses
// only when it sits or lies. Unpacked, the pictures of one species take 8 MB, so only those of the species seen last stay ready,
// and what no dragon in sight is painted from goes after a while; the browser keeps the files.
import { FRONT_HEADS } from '../../data/dragonFrontHeads.js';
import { DRESSING } from '../../data/dragonDressing.js';
import { BOXES, RIGGED, SHEET } from '../../data/dragonArt.js';
import { detail, PLAIN_FROM } from '../../fidelity.js';
import { createShelf } from '../../shelf.js';
import { letGo, sizeOf, unpacked } from '../../unpacked.js';
import { recolourHorns } from './colours.js';
import { withBareAhead, withBareHead, withBareHeights } from './heads/bare.js';
import { grownOn, layersOn } from './heads/layers.js';
import { giveHide } from './rig/hide.js';
import { giveRelief, hasRelief } from './rig/relief.js';
import { headFor, tallIn } from './ahead.js';
import { drawer, drawerReady } from './rig/tool.js';
import { VIEW, VIEWS } from './views.js';
import { finsOn } from './fins/layers.js';
import { backFinOn } from './backs/layers.js';
import { clawsOn } from './claws/layers.js';
import { tipOn } from './tails/layers.js';
import { netOnPose, netOnView, wornBy } from './worn.js';

const KEPT = 8, LITTLE_GB = 4; // species; and the memory of a device with little room
/** Whether this device cannot hold many pictures: it could not keep up before, or has little memory. */
export const littleRoom = () => detail('scene') >= PLAIN_FROM || navigator.deviceMemory <= LITTLE_GB;
const IDLE = 12000; // ms after which a picture nobody asked for is kept only while a dragon is painted from it
const shelves = [];
let fading = 0;
/** A shelf of pictures that lets go of what is no longer asked for. */
function shelfOf() {
    const shelf = createShelf(KEPT, { now: () => performance.now() }), { get } = shelf;
    shelves.push(shelf);
    return { ...shelf, get(key, make) { fading ||= setTimeout(fade, IDLE); return get(key, make); } };
}
function fade() {
    let held = 0;
    for (const shelf of shelves) held += shelf.fade(IDLE);
    fading = held ? setTimeout(fade, IDLE) : 0;
}
const sheets = shelfOf(), single = shelfOf(), turns = shelfOf(), rigs = shelfOf(), dressing = shelfOf(), pieces = shelfOf(), heads = shelfOf();
const SMALL_CELL = 224, ENOUGH = 1.25; // px of a pose in a small sheet, half of the painted one, and how much larger it may be shown
const address = (path) => `${import.meta.env.BASE_URL}art/dragons/${path}`;

// Where other horns grow, the painted ones are taken off: such a dragon has pictures of its own beside those of its species.
const keyOf = (dragon) => (grownOn(dragon) ? `${dragon.species} bare` : dragon.species);
const piecesFor = (dragon) => (grownOn(dragon) ? pieces.get(dragon.species, () => unpacked(address(`bare/${dragon.species}.webp`)).catch(() => { pieces.drop(dragon.species); return null; })) : Promise.resolve(null));
const bared = new WeakSet(); // the paintings without their horns
async function pictured(dragon, kind, path, most) {
    const [image, found] = await Promise.all([unpacked(address(path), most), piecesFor(dragon)]);
    if (!found) return image;
    const bare = withBareHead(image, found, dragon.species, kind);
    letGo(image);
    bared.add(bare);
    return bare;
}

/** Whether this dragon has a painting. */
export const isPainted = (dragon) => Object.hasOwn(BOXES, dragon.species);

/** -> { image, state: 'loading' | 'ready' | 'failed', ready } of a painted dragon; the first call starts loading. `ready` tells whether it worked, `image` is there from then on. cell: px one of its poses is shown with; where there is little room a small sheet does for a small picture, and takes the place of a large one that is no longer seen. */
export function sheetOf(dragon, cell = Infinity) {
    const path = `${dragon.species}.webp`, small = isSmall(cell);
    return arriving(sheets, keyOf(dragon) + (small ? ' small' : ''), () => pictured(dragon, 'cells', path, small ? SMALL_CELL * SHEET.columns : undefined).then(async (image) => { await skinned(dragon, image, STANDS); return image; }));
}

/** The same for a single pose of it (cellFor), as it is painted: a sixth of the room. */
export function cellOf({ species }, pose, cell = Infinity) {
    const { columns, rows, cells } = SHEET, at = cells.indexOf(pose), small = isSmall(cell);
    return arriving(single, `${species} ${pose}${small ? ' small' : ''}`, () => unpacked(address(`${species}.webp`), small ? SMALL_CELL : undefined, [at % columns, Math.floor(at / columns), columns, rows]));
}

const isSmall = (cell) => littleRoom() && cell <= SMALL_CELL * ENOUGH;
const arriving = (shelf, key, fetched) => shelf.get(key, () => {
    const sheet = { image: null, state: 'loading' };
    sheet.ready = fetched().then((image) => { Object.assign(sheet, { image, state: 'ready' }); return true; }, () => {
        sheet.state = 'failed';
        shelf.drop(key); // the next dragon of the species tries again
        return false;
    });
    return sheet;
});

/** Scales or folds for a painting, where there is room for that. -> a promise */
const skinned = ({ species }, painting, tall) => (littleRoom() ? Promise.resolve() : giveHide(painting, species, tall));

const formed = new WeakMap(); // painting -> a promise: its heights are there, or cannot be had
const STANDS = 0.4; // height of the standing dragon, share of the sheet's
/** The heights of a painting (rig/relief.js), for a dragon whose element shapes its skin, or that is lit by what is around it (rig/light.js). -> a promise of what was given */
async function withForms({ species, look }, kind, painting, tall, lit, given = painting) {
    await skinned({ species }, painting, tall);
    if (!painting || !(lit || hasRelief(look))) return given;
    if (!formed.has(painting)) formed.set(painting, unpacked(address(`relief/${kind}/${species}.webp`)).then((heights) => { const bare = bared.has(painting) ? withBareHeights(heights, species, kind, sizeOf(painting), kind === 'heads' ? FRONT_HEADS[species].piece : null) : null; if (bare) letGo(heights); return giveRelief(painting, bare ?? heights, tall); }, () => { formed.delete(painting); }));
    await formed.get(painting);
    return given;
}

/** The strip with the other views of this dragon's species (views.js): a promise of the image, null where there is none. */
export function turnsOf(dragon, lit = false) {
    const { species } = dragon, key = keyOf(dragon);
    if (!RIGGED.includes(species)) return Promise.resolve(null);
    const drawn = drawerReady(), loading = turns.get(key, () => pictured(dragon, 'turns', `turns/${species}.webp`).catch(() => { turns.drop(key); return null; }));
    return Promise.all([loading, drawn]).then(([strip]) => withForms(dragon, 'turns', strip, VIEW.tall, lit));
}

/** The head with which this dragon looks at the child (ahead.js): a promise of { image, head }, null where there is none. */
export function aheadOf(dragon, lit = false) {
    const { species } = dragon, head = headFor(species, { bare: Boolean(grownOn(dragon)), worn: wornBy(dragon).length > 0 });
    if (!head) return Promise.resolve(null);
    const key = `${keyOf(dragon)} ${head.path}`, front = head.kind === 'heads';
    return heads.get(key, () => Promise.all([unpacked(address(`${head.path}/${species}.webp`)), front && piecesFor(dragon)])
        .then(([image, found]) => { const bare = found ? withBareAhead(image, found, species, head.piece) : null; if (bare) letGo(image); return { image: bare ?? image, head }; }).catch(() => { heads.drop(key); return null; }))
        .then((found) => withForms(dragon, head.path, found?.image, tallIn(head), lit, found));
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
        .then((image) => {
            const picture = grows ? grown(image, species) : image;
            if (grows) letGo(image);
            return { grows, behind: false, on: (seen) => { const net = VIEWS.includes(seen) ? netOnView(thing, species, seen) : netOnPose(thing, species, seen); return net && { ...net, image: picture }; } };
        }, () => { dressing.drop(key); return null; }));
}

/**
 * What grows on this dragon's head (heads/), what is laid on it (worn.js), fins (fins/), a fin on its back (backs/), other claws (claws/) and another tip of its tail (tails/): a promise of [{ grows, tail, behind, on(picture) }], the lowest first. grows: it takes on all the colours the dragon has; behind: it is painted
 * before the head; on: -> { image, points, uv, triangles } in the picture of this name ('stand', 'sit', 'back' ...), shares of its cell, null where nothing is to be seen.
 */
export async function dressingOf(dragon, growth) {
    const [bare, ...worn] = await Promise.all([piecesFor(dragon), ...wornBy(dragon).map((thing) => pictureOf(thing, dragon.species))]);
    return [clawsOn(dragon), backFinOn(dragon), tipOn(dragon), finsOn(dragon), ...(bare ? layersOn(dragon, growth) : []), ...worn].filter(Boolean);
}

/** The parts on bones of this dragon's species, for a dragon that moves: a promise of { species: its name and whether its horns are off, image, rig }, null where there are none. */
export function partsOf(dragon, lit = false) {
    const { species } = dragon, key = keyOf(dragon);
    if (!RIGGED.includes(species)) return Promise.resolve(null);
    const drawn = drawerReady();
    return rigs.get(key, () => Promise.all([pictured(dragon, 'rig', `rig/${species}.webp`), fetch(address(`rig/${species}.json`)).then((answer) => answer.json())])
        .then(([image, rig]) => ({ species: key, image, rig }), () => { rigs.drop(key); return null; })).then(async (parts) => {
        await drawn;
        if (!parts) return parts;
        const { box, size, parts: { body } } = parts.rig, tall = ((box[3] - box[1]) * body.from[3]) / body.size[1] / size[1];
        return withForms(dragon, 'rig', parts.image, tall, lit, parts);
    });
}

/** Its sheet with all it needs to turn from pose to pose: a promise of the image, null if it cannot be had. cell: as for sheetOf. */
export async function posesOf(dragon, lit = false, cell = Infinity) {
    const sheet = sheetOf(dragon, cell);
    return (await sheet.ready) ? withForms(dragon, 'cells', sheet.image, STANDS, lit) : null;
}

/**
 * What one picture of it is painted from. pose: the cell of the sheet it shows (cellFor), view: of views.js, cell: as for sheetOf.
 * -> a promise of { image, parts, turns }: image is null while its parts, or its strip of views, do without the sheet; null if nothing can be had.
 */
export async function paintingsOf(dragon, { pose = 'stand', view = 'side', cell } = {}) {
    const ahead = pose === 'stand' ? null : posesOf(dragon, false, cell); // it is needed anyway
    const [parts, turns] = await Promise.all(view === 'side' ? [partsOf(dragon), null] : [null, turnsOf(dragon)]);
    if (!ahead && (parts || turns) && drawer()) return { image: null, parts, turns };
    const image = await (ahead ?? posesOf(dragon, false, cell));
    return image && { image, parts, turns };
}
