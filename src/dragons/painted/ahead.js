// The head that looks out of the picture at the child, on a body that stands sideways: where it sits, how it turns a little and how its mouth opens.
// Pure. A head is one of data/dragonFrontHeads.js, full from the front, or of data/dragonQuarterHeads.js, half from the side: { piece, skull, mouth, eyes, lean, kind, path }.
// Places in it are shares of the painting it was cut from.
import { inRow } from './rig/skin.js';
import { FRONT_EYES } from '../../data/dragonEyes.js';
import { FRONT_HEADS } from '../../data/dragonFrontHeads.js';
import { QUARTER_HEADS } from '../../data/dragonQuarterHeads.js';
import { netOver } from './morph.js';

const SKULL = 287; // px of the painting from crown to chin: as high as the painted heads from the side
const BODY = 780; // px of the painting: a dragon from the feet to the horns
const SEAT = { heads: [8, 46], quarter: [22, 46] }; // px of the painting from the top joint of the neck to the chin
const SLIDE = 0.1; // so far the middle of the face goes for a full turn, share of the width of the skull; its edge stays
const NOD = 0.06;
const TALL = 1.5; // the picture is so many times as high as wide: under the head it lies once more without eyes, half as large (scripts/cut-heads.py)
const GAPE = 0.52, JAW = 0.92; // the widest gap, a share of the way to the chin; so much of that way gives room

/**
 * The head with which this species looks at the child, null: none. bare: others grow there than the horns it was painted with. worn: horns of another painting are laid on, that goes only from the front.
 * path: the folder of its picture. kind: 'quarter' (half from the side) or 'heads' (from the front)
 */
export function headFor(species, { bare = false, worn = false } = {}) {
    const quarter = worn || !Object.hasOwn(QUARTER_HEADS, species) ? null : QUARTER_HEADS[species];
    if (quarter && (!bare || quarter.line)) return { ...quarter, kind: 'quarter', path: bare ? 'quarter/bare' : 'quarter' };
    return Object.hasOwn(FRONT_HEADS, species) ? { ...FRONT_HEADS[species], eyes: FRONT_EYES[species], lean: 0, kind: 'heads', path: 'heads' } : null;
}

/** -> (place in the head) => place in the painting of the body. joint: the top one of the neck */
export function seatOf({ skull: [middle, crown, chin], lean, kind }, joint) {
    const unit = SKULL / (chin - crown), cos = Math.cos(lean) * unit, sin = Math.sin(lean) * unit, [x, y] = [joint[0] + SEAT[kind][0], joint[1] + SEAT[kind][1]];
    return ([u, v]) => [x + (u - middle) * cos - (v - chin) * sin, y + (u - middle) * sin + (v - chin) * cos];
}

/** How tall the whole dragon would be in that picture, a share of the picture's height. */
export const tallIn = ({ skull: [, crown, chin], piece }) => ((BODY / SKULL) * (chin - crown)) / piece[2] / TALL;

/** The middle of that skull in px of the painting. */
export const middleOf = (head, joint) => seatOf(head, joint)([head.skull[0], (head.skull[1] + head.skull[2]) / 2]);

/** The face turns a little: its middle goes along, its edge stays. -> how much a place of the head goes along */
export const goesAlong = ({ skull: [middle, crown, chin, wide] }, [u, v]) => Math.max(0, 1 - ((u - middle) / (0.5 * wide)) ** 2 - ((v - (crown + chin) / 2) / (0.5 * (chin - crown))) ** 2) ** 2;
/** How far the middle goes. turn: [x, y], -1..1 */
export const wayOfFace = ({ skull: [, crown, chin, wide] }, [x, y]) => [x * SLIDE * wide, y * NOD * (chin - crown)];
export function turnedFace(head, turn) {
    const [right, down] = wayOfFace(head, turn);
    return ([u, v]) => { const near = goesAlong(head, [u, v]); return [u + right * near, v + down * near]; };
}

/** The net of the whole picture: { shares: places in the head, uv, triangles } */
export function netOfHead({ piece: [left, top, side] }) {
    const { shares, triangles } = netOver([0, 0, 1, 1]);
    return { shares: shares.map(([u, v]) => [left + u * side, top + v * side]), uv: Float32Array.from(shares.flatMap(([u, v]) => [u, v / TALL])), triangles };
}

/** A step in the head -> that step in the picture. */
export const stepInPicture = ({ piece: [, , side] }, [right, down]) => [right / side, down / side / TALL];

/** Places in the head -> places in the picture. skin: in the one without eyes */
export function inPicture({ piece: [left, top, side] }, places, skin = false) {
    const small = skin ? 0.5 : 1;
    return inRow(places, ([u, v]) => [((u - left) / side) * small, (((v - top) / side) * small + (skin ? 1 : 0)) / TALL]);
}

/**
 * Where the dragon's feet would be in that picture (rig/relief.js counts the rainbow from there), so that the head has the colours it has sideways: exactly so at `at`, a place in the head.
 * joint: the top one of the neck, foot: between the feet, px of the painting. skin: in the one without eyes, which is half as large
 */
export function feetIn(head, joint, foot, at, skin = false) {
    const { skull: [, crown, chin], piece: [, , side] } = head, unit = SKULL / (chin - crown), here = seatOf(head, joint)(at), [u, v] = inPicture(head, [at], skin);
    return [u - (here[0] - foot[0]) / unit / side, v - (here[1] - foot[1]) / unit / side / TALL];
}

/** An open mouth (0..1) for the shader (rig/tool.js): it gapes in the middle and is shut at both ends. */
export function mouthAhead({ mouth: [left, right, a, b, c, d, deep] }, open) {
    return { eye: [0, 0, 1, TALL], gape: [left, right, open * GAPE * JAW * deep], line: [a, b, c, d], deep: JAW * deep };
}
