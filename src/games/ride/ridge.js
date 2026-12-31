// The grass along the ridge of the slide, in the lands where grass grows: which pieces stand where, the same ones at the same place of the hill in every picture. Pure.
import { grassOf } from '../../kit/grass.js';
import { hash } from '../hash.js';
import { heightAt, inChasm, rimAt, splitAt } from './track.js';

export const PIECE = 56, KINDS = 6; // units one piece of ridge is wide; so many different ones
export const TALL = 16, LOW = 14, ASIDE = 10; // units the grass reaches over the ridge at most, under it, and to the side of its piece
const LEAST = 0.35, APART = 0.02; // of its size: smaller ones are left out; the routes lie apart from here on
const RIDGE = { // on a piece, units
    higher: -3, // its feet stand in the light edge of the ground, not on top of it
    tufts: { many: 3, blades: [4, 8], long: [6, 18], wide: [0.6, 1.2], across: 9, fan: 1.5 },
    short: { many: 11, long: [4, 8], wide: [0.7, 1.2], lean: 0.9 }, hangs: { many: 13, long: [6, 12], wide: [0.6, 1], lean: 1.3 },
};

/** The blades of one kind of piece, from the middle of its ridge. */
export const bladesOf = (kind) => grassOf((salt, n) => hash(kind * 4099 + salt * 131 + n), RIDGE);

/** The pieces of a route's ridge between two places. few: every second one. -> [{ x, y: the middle of a piece on the ridge, slope, size: 0..1, kind }] */
export function ridgeGrass(track, lane, x0, x1, few = false) {
    const all = [];
    for (let i = Math.floor(x0 / PIECE); i * PIECE < x1; i++) {
        if (few && i % 2) continue;
        const from = i * PIECE, x = from + PIECE / 2, to = from + PIECE;
        if ([from, x, to].some((at) => inChasm(track, lane, at))) continue;
        // where the routes lie apart, the grass of the front one stays under the ridge of the back one: nothing grows before the dragon up there
        const size = lane || splitAt(track, x) < APART ? 1 : Math.min(1, (rimAt(track, 0, x) - rimAt(track, 1, x)) / TALL);
        if (size >= LEAST) all.push({ x, y: heightAt(track, lane, x), slope: (heightAt(track, lane, to) - heightAt(track, lane, from)) / PIECE, size, kind: Math.floor(hash(i + lane * 613) * KINDS) });
    }
    return all;
}
