// Pictures of the child's own dragons, kept on this device: it takes a second or more until the first one can be drawn from its 3D form, and the
// still picture of its kind has other ears, horns, wings and another tail. Drawn from the form once that is there, for the next visit; it stays until there
// is a newer one: after a new build, or a little older, a dragon is still more like itself than like the picture of its kind.
// Only of dragons that live with the child, never of one that was met: where that was is nobody's business. A browser that keeps nothing shows what it showed before.
import { hashText } from '../random.js';
import { fitted } from './headroom.js';
import { DRAWN, restingFrame } from './stand-in.js';

const MOST = 40, HEAVIEST = 90_000, STEPS = 10; // pictures; bytes of one; steps from a hatchling to a grown dragon: with each of them its picture is made anew
const TYPE = 'image/webp', QUALITY = 0.82, GROWTH = 'x-growth', STATE = 'x-state';

/** Whether it lives with the child (its `since` is written down when it moves in) and one knows how old it is. */
export const isOwn = (dragon, growth) => Number.isFinite(dragon.since) && Number.isFinite(growth);

/** The name its picture is kept under: a number out of what draws the dragon as long as it lives, and nothing else about it. way: 'standing', 'sitting' or 'lying' (stand-in.js) */
export function keyOf({ species, seed, look }, way) {
    const { eggTooth, ...lasting } = look ?? {}; // that one falls out after a few days
    return `${hashText(JSON.stringify([species, seed, lasting])).toString(36)}-${way}`;
}
/** What else it shows: where that is different now, its picture is made anew. */
export const stateOf = ({ look, ribbon }, growth, build) => [Math.round(growth * STEPS), ribbon ? 'ribbon' : 'bare', look?.eggTooth ? 'egg tooth' : '', build].join('/');

/** Where they are kept: a store of its own for every address; release, dev and branches share one origin. */
export const storeOf = (base) => `drago-go:${base}:own-dragons`;
/** Stores of the game as it was until December 2026, one for every build. */
export const outworn = (names, base) => names.filter((name) => name.startsWith(`drago-go:${base}:dragons:`));

let store = null;
const opened = () => (store ??= (async () => {
    const base = import.meta.env.BASE_URL;
    for (const name of outworn(await caches.keys(), base)) await caches.delete(name);
    return caches.open(storeOf(base));
})());
const addressOf = (dragon, way) => new URL(`own-dragon/${keyOf(dragon, way)}`, document.baseURI).href; // nothing is ever fetched from there

/** -> a promise of its pictures as createStandIn() (stand-in.js) takes them, or null */
export async function ownStill(dragon, growth, way) {
    if (!isOwn(dragon, growth)) return null;
    try {
        const kept = await (await opened()).match(addressOf(dragon, way));
        return kept ? { [way]: await createImageBitmap(await kept.blob()), growth: Number(kept.headers.get(GROWTH)) } : null;
    } catch { return null; }
}

/** -> a promise: whether a picture is to be made of it, because there is none that shows it as it is now */
export async function isWanted(dragon, growth, way) {
    if (!isOwn(dragon, growth)) return false;
    try { return (await (await opened()).match(addressOf(dragon, way)))?.headers.get(STATE) !== stateOf(dragon, growth, __BUILD__); } catch { return false; }
}

/** make: (height) -> a figure of its form that tall. -> a canvas with the dragon as it rests, without a shadow and without the light of a place, drawn like the pictures of its kind however small it stands there now */
export function drawnAtRest(make, cell) {
    const { wide, high, floor, height } = DRAWN, canvas = Object.assign(document.createElement('canvas'), { width: wide, height: high });
    fitted(make, height * high, floor * high).figure(canvas.getContext('2d'), restingFrame(cell), wide / 2, floor * high, { ground: true, shadowed: false, alone: true });
    return canvas;
}

/** canvas: of drawnAtRest() */
export async function keepStill(dragon, growth, way, canvas) {
    if (!isOwn(dragon, growth)) return;
    try {
        const picture = await new Promise((done) => { canvas.toBlob(done, TYPE, QUALITY); });
        if (!picture || picture.size > HEAVIEST) return;
        const kept = await opened();
        await kept.put(addressOf(dragon, way), new Response(picture, { headers: { 'content-type': picture.type, [GROWTH]: String(growth), [STATE]: stateOf(dragon, growth, __BUILD__) } }));
        const all = await kept.keys(); // the oldest first
        for (const one of all.slice(0, Math.max(0, all.length - MOST))) await kept.delete(one);
    } catch { /* the device is full, or keeps nothing */ }
}
