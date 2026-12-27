// The shadow under a thing that stands (footprint.js) as a picture for a stage.
import { LAST_DETAIL, detail } from '../fidelity.js';
import { footprint } from './footprint.js';

const DARK = '20 24 30', ROWS = 64; // px: so high is the small copy it is worked out of
const ASIDE = 0.12; // of its height: so far it reaches to the side in a light from half above
const kept = new WeakMap(); // picture -> what was asked for -> its shadow

function made(picture, below, aside, tone, sunk) {
    const high = ROWS, wide = Math.round((picture.width / picture.height) * high), copy = Object.assign(document.createElement('canvas'), { width: wide, height: high }), ctx = copy.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(picture, 0, 0, wide, high);
    const seen = ctx.getImageData(0, 0, wide, high).data, alpha = Uint8ClampedArray.from({ length: wide * high }, (_, i) => seen[i * 4 + 3]);
    const ground = Math.round((1 - below) * high), print = footprint(alpha, wide, high, ground, aside, sunk), [r, g, b] = tone.split(' ').map(Number);
    if (!print) return null;
    copy.width = print.wide;
    copy.height = print.high;
    const pixels = ctx.createImageData(print.wide, print.high);
    print.dark.forEach((dark, i) => pixels.data.set([r, g, b, dark], i * 4));
    ctx.putImageData(pixels, 0, 0);
    return { picture: copy, grows: [print.wide / wide, print.high / high], below: (print.high - (ground - print.top)) / print.high };
}

/** The same thing in the same light has its shadow made once. */
function shadowOf(picture, below, aside, tone, sunk) {
    const known = kept.get(picture) ?? kept.set(picture, new Map()).get(picture), key = `${below.toFixed(3)} ${aside.toFixed(2)} ${tone} ${sunk}`;
    if (!known.has(key)) {
        try { known.set(key, made(picture, below, aside, tone, sunk)); } catch (error) { console.warn(error); known.set(key, null); }
    }
    return known.get(key);
}

/**
 * The thing as it is given to stage.sheet: its picture (that never changes), at, width, height, below. sun: [right, up, towards the child]. tone: 'r g b'. sunk: what is below its foot lies in the ground.
 * -> its shadow for stage.sheet; null where its outline says nothing (it touches the ground nowhere, cannot be read) and on the weakest devices: then shadow.js has a round one
 */
export function footShadow({ picture, at: [x, y, z], width, height, below, sun, tone = DARK, sunk = false }) {
    const shadow = detail('scene') >= LAST_DETAIL ? null : shadowOf(picture, below, -ASIDE * (sun[0] / Math.max(0.35, sun[1])), tone, sunk);
    return shadow && { at: [x, y, z - 0.02], width: width * shadow.grows[0], height: height * shadow.grows[1], below: shadow.below, picture: shadow.picture, onTop: true };
}
