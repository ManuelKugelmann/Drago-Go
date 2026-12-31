// The light on the hills of the 3D map, worked out from the measured heights and finer than the net (relief.js): so even a town
// on flat land shows its banks and terraces. The ground takes it as a picture (view/solid/materials.js). Pure.
import { LIGHT } from './light.js';

/** Banks and ditches, and the great forms of the land: what is left when the heights are blurred over so many points. */
const FINE = 0.45, WIDE = 0.55, BLUR = 6;
/** The heights are rounded to so many metres. A gentle slope is stairs that are not there, and lit as such a meadow looks woven: what is finer than the great forms counts only as far as it is more than one stair. */
const STAIR_M = 0.5;
const beyond = (slope, stair) => Math.sign(slope) * Math.max(0, Math.abs(slope) - stair);
/** How much brighter a ridge is than a slope, and how much darker a hollow. */
const RIDGE = 0.22;
/** A slope as steep as this is the steepest the picture tells apart. */
export const STEEPEST = 1.5;
/** Gentle slopes are lit almost like steep ones: the eye finds the hills by them. */
const softly = (slope) => Math.max(-1, Math.min(1, Math.asinh(slope * 6) / Math.asinh(9.6)));

/** The mean over a square of points around every point. */
export function blurred(values, side, by) {
    const pass = (from, step, next) => {
        const to = new Float32Array(from.length);
        for (let line = 0; line < side; line++) {
            const at = (i) => from[line * next + Math.max(0, Math.min(side - 1, i)) * step];
            let sum = 0;
            for (let i = -by; i <= by; i++) sum += at(i);
            for (let i = 0; i < side; i++) { to[line * next + i * step] = sum / (2 * by + 1); sum += at(i + by + 1) - at(i - by); }
        }
        return to;
    };
    return pass(pass(values, 1, side), side, 1);
}

/**
 * heights: side x side metres, row after row to the north, `step` metres apart. typical: a slope that is steep for this land. gain: so many times as steep it is built.
 * -> two bytes a point: the sun on it (128: as on flat land) and how steep it is (255: STEEPEST),
 * half way between the real land and the one that is built: grass turns to earth and rock by it, and a meadow on a hill is no cliff
 */
export function hillshade(heights, side, step, typical, gain) {
    const rises = [-LIGHT[0], -LIGHT[1]].map((part) => part / Math.hypot(LIGHT[0], LIGHT[1])); // a slope that rises this way, away from the sun, faces it
    const calm = blurred(heights, side, BLUR), out = new Uint8Array(side * side * 2), line = (n) => Math.max(0, Math.min(side - 1, n)) * side, stair = STAIR_M / (2 * step);
    for (let j = 0; j < side; j++) {
        for (let i = 0; i < side; i++) {
            const here = j * side + i, west = Math.max(0, i - 1), east = Math.min(side - 1, i + 1), wide = [Math.max(0, i - 3), Math.min(side - 1, i + 3)];
            const cx = (calm[j * side + wide[1]] - calm[j * side + wide[0]]) / ((wide[1] - wide[0]) * step), cy = (calm[line(j + 3) + i] - calm[line(j - 3) + i]) / (6 * step);
            const dx = cx + beyond((heights[j * side + east] - heights[j * side + west]) / ((east - west) * step) - cx, stair), dy = cy + beyond((heights[line(j + 1) + i] - heights[line(j - 1) + i]) / (2 * step) - cy, stair);
            const sun = FINE * softly((dx * rises[0] + dy * rises[1]) / typical) + WIDE * softly((1.6 * (cx * rises[0] + cy * rises[1])) / typical);
            const over = Math.max(-1, Math.min(1, (heights[here] - calm[here]) / (typical * step * BLUR * 0.5)));
            out[here * 2] = Math.round(128 + 127 * Math.max(-1, Math.min(1, sun + RIDGE * over)));
            out[here * 2 + 1] = Math.round(255 * Math.min(1, (Math.hypot(dx, dy) * Math.sqrt(gain)) / STEEPEST));
        }
    }
    return out;
}
