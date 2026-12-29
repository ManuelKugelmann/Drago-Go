// Pictures of the child's own dragons, kept on this device: it takes a second or more until the first one can be drawn from its 3D form, and the
// still picture of its kind has other ears, horns, wings and another tail. Drawn from the form once that is there, for the next visit.
// Only of dragons that live with the child, never of one that was met: where that was is nobody's business. A browser that keeps nothing shows what it showed before.
import { hashText } from '../random.js';
import { DRAWN, restingFrame } from './stand-in.js';

const MOST = 40, HEAVIEST = 90_000, STEPS = 10; // pictures; bytes of one; steps from a hatchling to a grown dragon: with each of them it is another picture
const LEAST = 400, ENOUGH = 0.65; // px across: from a smaller dragon none is made, it would be blurred in a larger place; one that has less than this share of the pixels is made anew
const TYPE = 'image/webp', QUALITY = 0.82, GROWTH = 'x-growth';
const stepOf = (growth = 0) => Math.round(growth * STEPS);

/** Whether it lives with the child (its `since` is written down when it moves in) and one knows how old it is. */
export const isOwn = (dragon, growth) => Number.isFinite(dragon.since) && Number.isFinite(growth);

/** The name a picture is kept under: a number out of what draws the dragon, and nothing else about it. way: 'standing', 'sitting' or 'lying' (stand-in.js) */
export const keyOf = ({ species, seed, look, ribbon }, growth, way) => `${hashText(JSON.stringify([species, seed, look ?? null, ribbon === true, stepOf(growth)])).toString(36)}-${way}`;

/** Where they are kept: a store of its own for every address and every build, for a form may look different in the next one. */
export const storeOf = (base, build) => `drago-go:${base}:dragons:${build}`;
/** Those of earlier builds at the same address; release, dev and branches share one origin. */
export const outworn = (names, base, build) => names.filter((name) => name.startsWith(storeOf(base, '')) && name !== storeOf(base, build));

/** Whether a picture is to be made of a dragon that stands on a canvas `wide` px across. key: of keyOf(); known: what ownStill() found when it came */
export const isWanted = (wide, key, known) => wide >= LEAST && (known?.key !== key || known.wide < ENOUGH * Math.min(wide, DRAWN.wide));

let store = null;
const opened = () => (store ??= (async () => {
    const base = import.meta.env.BASE_URL;
    for (const name of outworn(await caches.keys(), base, __BUILD__)) await caches.delete(name);
    return caches.open(storeOf(base, __BUILD__));
})());
const addressOf = (key) => new URL(`own-dragon/${key}`, document.baseURI).href; // nothing is ever fetched from there

/** -> a promise of its pictures as createStandIn() (stand-in.js) takes them, with { key, wide }, or null */
export async function ownStill(dragon, growth, way) {
    if (!isOwn(dragon, growth)) return null;
    try {
        const key = keyOf(dragon, growth, way), kept = await (await opened()).match(addressOf(key));
        if (!kept) return null;
        const picture = await createImageBitmap(await kept.blob());
        return { [way]: picture, growth: Number(kept.headers.get(GROWTH)), key, wide: picture.width };
    } catch { return null; }
}

/** figure: of its form, for a canvas of wide x tall px. -> a canvas with the dragon as it rests, without a shadow and without the light of a place, placed as in the pictures of its kind */
export function drawnAtRest(figure, { wide, tall }, cell) {
    const less = Math.min(1, DRAWN.wide / wide), canvas = Object.assign(document.createElement('canvas'), { width: Math.round(wide * less), height: Math.round(tall * less) }), ctx = canvas.getContext('2d');
    ctx.scale(less, less);
    figure(ctx, restingFrame(cell), wide / 2, DRAWN.floor * tall, { ground: true, shadowed: false });
    return canvas;
}

/** canvas: of drawnAtRest() */
export async function keepStill(dragon, growth, way, canvas) {
    if (!isOwn(dragon, growth)) return;
    try {
        const picture = await new Promise((done) => { canvas.toBlob(done, TYPE, QUALITY); });
        if (!picture || picture.size > HEAVIEST) return;
        const kept = await opened();
        await kept.put(addressOf(keyOf(dragon, growth, way)), new Response(picture, { headers: { 'content-type': picture.type, [GROWTH]: String(growth) } }));
        const all = await kept.keys(); // the oldest first
        for (const one of all.slice(0, Math.max(0, all.length - MOST))) await kept.delete(one);
    } catch { /* the device is full, or keeps nothing */ }
}
