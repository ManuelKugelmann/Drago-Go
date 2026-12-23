// The head of a sitting dragon: it has no bones there, so its picture is bent round the neck, the iris is moved inside its eye
// and the skin above the eye is drawn down over it as a lid. Pure. Places are shares of the cell, y down.
import { lookThrough, netOnEye } from './eyes.js';

const TURN = 0.11, NOD = 0.12; // radians at the widest look
const HEAD = [0.17, 0.31]; // all of the head turns as one, further from its middle it fades out
const FACE = { wide: 0.12, high: 0.1, move: [0.022, 0.014] }; // the middle of the face goes along with the look
const COLUMNS = 14;
const SKIN = 0.4, CLEAR = 0.12, LASH = 0.2; // the lid is skin from so far above the eye, up to so close to it, and the eye's upper line: shares of half its height
const BANDS = 3; // rows of the lid: where the skin begins, where it ends, the line above and below
const SLANT = 0.24; // the ends of a slanted lid, shares of the eye's height
const AHEAD = 0.3; // it is painted looking ahead: so much of the way is left for the iris in that direction

const ramp = (value, from, to) => { const t = Math.min(1, Math.max(0, (value - from) / (to - from))); return t * t * (3 - 2 * t); };

/** known: the points of this picture (data/dragonPoints.js). look: gaze.head of motion.js. -> how far a place of the picture goes */
export function turnSeated([x, y], { eye, nape, chin }, [aside, down]) {
    const middle = [(eye[0] + chin[0]) / 2 - 0.02, (eye[1] + chin[1]) / 2 - 0.05];
    const goes = 1 - ramp(Math.hypot(x - middle[0], y - middle[1]), ...HEAD);
    if (!goes) return [0, 0];
    const turn = goes * (TURN * aside * 0.6 + NOD * down), dx = x - nape[0], dy = y - nape[1];
    const near = Math.exp(-(((x - eye[0] - 0.05) / FACE.wide) ** 2) - ((y - eye[1] - 0.03) / FACE.high) ** 2);
    return [Math.cos(turn) * dx - Math.sin(turn) * dy - dx + near * FACE.move[0] * aside, Math.sin(turn) * dx + Math.cos(turn) * dy - dy + near * FACE.move[1] * down];
}

/** box: [middle x, y, half width, half height] of the eye. -> { look: net over the eye, lid: net over the eye and the skin above } */
export function eyeNets(box) {
    const triangles = [];
    for (let r = 0; r <= BANDS; r++) for (let c = 0; c <= COLUMNS; c++) {
        if (r < BANDS && c < COLUMNS) { const i = r * (COLUMNS + 1) + c, below = i + COLUMNS + 1; triangles.push(i, i + 1, below, i + 1, below + 1, below); }
    }
    return { box, look: netOnEye(box), lid: { triangles } };
}

/** Where the net over the eye takes its picture from. */
export const seenThrough = ({ look, box }, [x, y]) => lookThrough(look, box, [x > 0 ? x * AHEAD : x, y]);

/** shut: 0..1. slant: its right end lower (above 0) or higher. -> { at, from }: where the points of the lid lie now, and where their picture comes from */
export function lidAt({ box: [x, y, wide, high] }, shut, slant = 0) {
    const at = [], from = [];
    for (let r = 0; r <= BANDS; r++) for (let c = 0; c <= COLUMNS; c++) {
        const across = (c / COLUMNS) * 2 - 1, round = Math.sqrt(1 - across * across), arc = round * high, top = y - arc, line = LASH * arc;
        const begins = top - SKIN * high, edge = top + line + Math.min(1, Math.max(0, shut + slant * SLANT * across)) * (2 * arc - line);
        const column = x + across * wide;
        from.push([column, [begins, top - CLEAR * high, top, top + line][r]]);
        at.push([column, [begins, edge - line - CLEAR * high * (1 - shut), edge - line, edge][r]]);
    }
    return { at, from };
}
