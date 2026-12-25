// How what grows or lies in a land of the book goes over into its painted ground, as at a meeting (scene3d/rooted.js). Pure.
import { EXTENT, EXTENTS } from '../data/extents.js';
import { meanOf, rootedIn, tintTo } from '../scene3d/rooted.js';

export const HIDE = 0.72; // height of the room its picture has, as a share of the width (.book-hide); the picture stands at its bottom, as large as fits

/**
 * art: its picture; width, height: of the picture.
 * -> shares of the room's height, from the bottom: nothing is seen below `cut`, all from `full` on; `sinks`: so much lower it lies;
 *    wide: how wide it stands, as a share of the room's width; shade: how strong the shadow under it is, 0 to 1
 */
export function footOf(art, width, height) {
    const share = Math.min(1, height / width / HIDE), { shade, sheet: { below, foot, cut } } = rootedIn(art, 1);
    return { cut: cut * share, full: (cut + foot) * share, sinks: below * share, wide: (EXTENTS[art] ?? EXTENT).foot * Math.min(1, (HIDE * width) / height), shade };
}

const LIGHT = 0.45; // what is not ground itself still stands in the light of its place: so much of the ground's tone it takes on
/**
 * What a thing's colours are multiplied by where it stands in the painting; it only gets darker.
 * ground: { points (four bytes each), wide, high } a small copy of the painting; own: small copy of the thing; at: [across, down] in the painting, as shares.
 */
export function toneOf(art, { points, wide, high }, own, [across, down]) {
    const takes = rootedIn(art, 1).takes || LIGHT;
    const column = Math.max(1, Math.min(wide - 2, Math.floor(across * wide))), row = Math.max(0, Math.min(high - 1, Math.floor(down * high)));
    const there = points.subarray((row * wide + column - 1) * 4, (row * wide + column + 2) * 4);
    return tintTo(meanOf(there), meanOf(own, 0.5), takes).map((one) => Math.min(1, one));
}
