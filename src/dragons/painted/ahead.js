// The head that looks out of the picture at the child, on a body that stands sideways: where it sits, how it turns a little and how its mouth opens.
// Pure. Places in the head are shares of the front cell of the turned views, as in data/dragonEyes.js.
import { FRONT_HEADS } from '../../data/dragonFrontHeads.js';
import { netOver } from './morph.js';

const SKULL = 287; // px of the painting from crown to chin: as high as the painted heads from the side
const BODY = 780; // px of the painting: a dragon from the feet to the horns
const SEAT = [8, 46]; // px of the painting from the top joint of the neck to the chin
const SLIDE = 0.13; // so far the middle of the face goes for a full turn, share of the width of the skull; its edge stays
const NOD = 0.06;
const TALL = 1.5; // the picture is so many times as high as wide: under the head it lies once more without eyes, half as large (scripts/cut-heads.py)
const GAPE = 0.52, JAW = 0.92; // the widest gap, a share of the way to the chin; so much of that way gives room

/** Whether this species has such a head. */
export const looksAhead = (species) => Object.hasOwn(FRONT_HEADS, species);

/** -> (place in the cell) => place in the painting of the body. joint: the top one of the neck */
export function seatOf(species, joint) {
    const { skull: [middle, crown, chin] } = FRONT_HEADS[species], unit = SKULL / (chin - crown);
    return ([u, v]) => [joint[0] + SEAT[0] + (u - middle) * unit, joint[1] + SEAT[1] + (v - chin) * unit];
}

/** How tall the whole dragon would be in that picture, a share of the picture's height. */
export const tallIn = (species) => { const { skull: [, crown, chin], piece } = FRONT_HEADS[species]; return ((BODY / SKULL) * (chin - crown)) / piece[2] / TALL; };

/** The middle of that skull in px of the painting. */
export const middleOf = (joint) => [joint[0] + SEAT[0], joint[1] + SEAT[1] - SKULL / 2];

/** The face turns a little: its middle goes along, its edge stays. turn: [x, y], -1..1 */
export function turnedFace(species, [x, y]) {
    const { skull: [middle, crown, chin, wide] } = FRONT_HEADS[species], high = chin - crown;
    return ([u, v]) => {
        const near = Math.max(0, 1 - ((u - middle) / (0.5 * wide)) ** 2 - ((v - (crown + chin) / 2) / (0.5 * high)) ** 2);
        return [u + x * SLIDE * wide * near, v + y * NOD * high * near];
    };
}

/** The net of the whole picture: { shares: places in the cell, uv, triangles } */
export function netOfHead(species) {
    const [left, top, side] = FRONT_HEADS[species].piece, { shares, triangles } = netOver([0, 0, 1, 1]);
    return { shares: shares.map(([u, v]) => [left + u * side, top + v * side]), uv: Float32Array.from(shares.flatMap(([u, v]) => [u, v / TALL])), triangles };
}

/** Places in the cell -> places in the picture. skin: in the one without eyes */
export function inPicture(species, places, skin = false) {
    const [left, top, side] = FRONT_HEADS[species].piece, small = skin ? 0.5 : 1;
    return Float32Array.from(places.flatMap(([u, v]) => [((u - left) / side) * small, (((v - top) / side) * small + (skin ? 1 : 0)) / TALL]));
}

/** An open mouth (0..1) for the shader (rig/tool.js): it gapes in the middle and is shut at both ends. */
export function mouthAhead(species, open) {
    const [left, right, a, b, c, d, deep] = FRONT_HEADS[species].mouth;
    return { eye: [0, 0, 1, TALL], gape: [left, right, open * GAPE * JAW * deep], line: [a, b, c, d], deep: JAW * deep };
}
