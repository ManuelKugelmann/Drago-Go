// How the skin of a kind lies on its form (laid.js), worked out beforehand by scripts/lay-skins.mjs, as working it out takes a phone long enough to be felt. Pure.
import { lipsOf } from './grasp.js';
import { laidOn } from './laid.js';

const WIDEST = 2; // heights: no place on a skin lies further from where it begins
const HEAD = 4; // bytes at the start of the file: where on the spine the head begins

/** rig: of a form, surface: of surfaceOf() -> as of laidOn() */
export function linesOf(rig, surface) {
    const head = rig.bones.find(({ name }) => name === 'head').at;
    return laidOn(surface, rig.bones, { tail: rig.sockets.tailTip.at, lips: [...lipsOf({ ...surface, made: surface.positions }, rig).map((value, i) => value + head[i]), 0] });
}

/** lies: of linesOf() -> the bytes of its file: one half of the dragon, the other is its mirror */
export function packed({ laid, limb, head }) {
    const half = limb.length / 4, bytes = new ArrayBuffer(HEAD + half * 10);
    new Float32Array(bytes, 0, 1)[0] = head;
    new Int16Array(bytes, HEAD, half * 4).set(laid.subarray(0, half * 4).map((value) => Math.round(Math.min(1, Math.max(-1, value / WIDEST)) * 32767)));
    new Uint8Array(bytes, HEAD + half * 8).set(limb.subarray(0, half * 2).map((value) => Math.round(value * 255)));
    return bytes;
}

/** bytes: of the file, count: points of the whole net -> as of linesOf(), null: the file belongs to another net */
export function unpacked(bytes, count) {
    const half = count / 2;
    if (bytes.byteLength !== HEAD + half * 10) return null;
    const twice = (values, by) => new Float32Array(values.length * 2).map((_, i) => values[i % values.length] * by);
    return { laid: twice(new Int16Array(bytes, HEAD, half * 4), WIDEST / 32767), limb: twice(new Uint8Array(bytes, HEAD + half * 8), 1 / 255), head: new Float32Array(bytes, 0, 1)[0] };
}
