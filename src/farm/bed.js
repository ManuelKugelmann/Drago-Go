// A bed of dug earth in the hill: a heap with furrows, in any form between a long bow and a round hill. Pure, for stage.mesh (see scene3d/ground.js).
// bed: { x, z: its middle, wide, deep, bend: so far its ends lie behind its middle, turn: radians, round: 0 with corners .. 1 without, high }, units
import { facing } from '../scene3d/ground.js';
import { OVER, shadeAlong, stonesAlong } from './ground.js';

const ACROSS = 28, DOWN = 28, RIDGES = 4, FURROW = 0.05, RUNS_OUT = 0.9, CORNER = 0.34, ENDS = 0.62; // ENDS: from there on (share of half its width) it falls gently to its two ends
const LIGHT = [-0.45, 0.8, 0.4], SHEET = [3.2, 1.4], STEEP = 0.66, STEPS = 24; // units across and down that the picture of the earth covers where it lies flat, with its RIDGES, and down where it stands upright; pieces of a slope
const BLADES = { across: 4, up: [0, 0.5, 1], rim: 0.02 }; // the net of one tuft: see-through at its foot and its two sides; rim: of its picture, which goes on over its edges
const EDGE = { from: 0.24, most: 0.3, many: 26, sinks: 0.13 }, TURF = { apart: 0.17, wide: [0.5, 0.85], out: 0.95, sway: 0.07, less: 0.5, beside: 0.2, round: [-0.02, 1.02] }; // the stones before it: from its right side round to its left one, further round the wider the bed is against its depth, for they are not to run away from the child (shares of half a turn); at both ends they sink into the ground. The grass: units between its tufts, how wide they are, how much narrower at its ends, how far (of that) they stand beside it there

/** A place in the bed, across and down from -0.5 to 0.5. -> { x, z } from its middle, units */
export function spotIn({ wide, deep, bend = 0, turn = 0 }, across, down) {
    const x = across * wide, z = down * deep - bend * (4 * across * across - 1 / 3);
    return { x: x * Math.cos(turn) - z * Math.sin(turn), z: x * Math.sin(turn) + z * Math.cos(turn) };
}
/** The other way round: -> { across, down } */
function placeIn({ wide, deep, bend = 0, turn = 0 }, px, pz) {
    const x = px * Math.cos(turn) + pz * Math.sin(turn), z = pz * Math.cos(turn) - px * Math.sin(turn), across = x / wide;
    return { across, down: (z + bend * (4 * across * across - 1 / 3)) / deep };
}

/** a, b: -1 .. 1 across and down in a square, which is bent into the form of the bed; seed: gives every bed its own outline. -> { x, z } from its middle */
function knot(bed, seed, a, b) {
    const far = Math.max(Math.abs(a), Math.abs(b)), long = Math.hypot(a, b) || 1, less = 1 - (CORNER + (1 - CORNER) * (bed.round ?? 0)) * (1 - far / long) * far, turn = Math.atan2(b, a);
    const more = less * (1 + 0.05 * Math.sin(turn * 3 + seed) + 0.04 * Math.sin(turn * 5 + seed * 2.3));
    return spotIn(bed, (a * more) / 2, (b * more) / 2);
}
/** Its outline at an angle, 0 at its right end, a quarter turn in front. */
const rim = (bed, seed, angle) => { const a = Math.cos(angle), b = Math.sin(angle), far = Math.max(Math.abs(a), Math.abs(b)); return knot(bed, seed, a / far, b / far); };

/** How much of its picture (scripts/paint-soil.py) lies between the middle of the heap and t (-1 .. 1 down): it is laid along the slope, or it would be drawn out where the edge is steep. */
function alongHeap(deep, high) {
    const steps = [0];
    for (let i = 1; i <= STEPS; i++) steps.push(steps[i - 1] + Math.hypot(deep / 2 / STEPS / SHEET[1], (high * ((i / STEPS) ** 4 - ((i - 1) / STEPS) ** 4)) / STEEP));
    return (t) => { const at = Math.min(1, Math.abs(t)) * STEPS, low = Math.min(STEPS - 1, Math.floor(at)); return Math.sign(t) * (steps[low] + (steps[low + 1] - steps[low]) * (at - low)); };
}

/** How high the heap is at a place of its square, against its middle: steep in front and behind, gentle at its ends. */
const heaped = (across, down) => { const a = Math.min(1, Math.max(0, (Math.abs(across) - ENDS) / (1 - ENDS))); return (1 - Math.min(1, Math.max(Math.abs(across), Math.abs(down))) ** 4) * (1 - a * a * (3 - 2 * a)); };

/** The room it takes: -> { left, right, back, front } in the world's units */
export function roomOf(bed, seed = 0) {
    const all = Array.from({ length: 48 }, (_, i) => rim(bed, seed, (i / 24) * Math.PI)), xs = all.map(({ x }) => bed.x + x), zs = all.map(({ z }) => bed.z + z);
    return { left: Math.min(...xs), right: Math.max(...xs), back: Math.min(...zs), front: Math.max(...zs) };
}

/** Its outer edge runs out into the grass: for a soft mesh with farm/soil. height(x, z): the ground; part: of its size, where it is not dug in full; dug: in ridges */
export function bedMesh(height, bed, { high, colour, seed, part = 1, dug = true }) {
    const own = { ...bed, wide: bed.wide * part, deep: bed.deep * part }, slope = alongHeap(own.deep, high), ridges = Math.max(2, Math.round(2 * slope(1) * RIDGES)), v = (b) => ((1 + slope(b) / slope(1)) * ridges) / 2 / RIDGES;
    const over = (a, b) => (high - (dug ? FURROW * Math.cos(v(b) * RIDGES * 2 * Math.PI) : 0)) * heaped(a, b);
    const ground = (px, pz) => { // the heap as a height of its own, for its light
        const { across, down } = placeIn(own, px - bed.x, pz - bed.z);
        return height(px, pz) + over(across * 2, down * 2);
    };
    const knots = Array.from({ length: (ACROSS + 1) * (DOWN + 1) }, (_, i) => {
        const a = ((i % (ACROSS + 1)) / ACROSS) * 2 - 1, b = (Math.floor(i / (ACROSS + 1)) / DOWN) * 2 - 1, far = Math.max(Math.abs(a), Math.abs(b)), at = knot(own, seed, a, b), px = bed.x + at.x, pz = bed.z + at.z;
        const n = facing(ground, px, pz, 0.06), light = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]), shade = (0.36 + 0.78 * light) * (1 - 0.3 * far ** 8) + 0.05 * Math.sin(px * 9 + pz * 13);
        const beside = Math.min(1, Math.max(0, (Math.abs(a) - Math.abs(b)) * 3)), from = RUNS_OUT - beside * (0.1 + 0.07 * Math.sin(px * 13 + pz * 17 + seed)), alpha = far <= from ? 1 : (1 - far) / (1 - from);
        return { at: [px, height(px, pz) + 0.03 + over(a, b), pz], uv: [(a * own.wide) / 2 / SHEET[0] + seed * 0.37, v(b)], colour: [...colour.map((one) => one * shade * alpha), alpha] };
    });
    const positions = [], uvs = [], colors = [];
    for (let row = 0; row < DOWN; row++) for (let column = 0; column < ACROSS; column++) {
        const one = row * (ACROSS + 1) + column, next = one + ACROSS + 1;
        for (const i of [one, next, one + 1, one + 1, next, next + 1]) { positions.push(...knots[i].at); uvs.push(...knots[i].uv); colors.push(...knots[i].colour); }
    }
    return { positions, uvs, colors };
}

/** The stones that hold it in front. tall, long: how large their picture is, units. -> { stones, shade }: a mesh with `edges` and a soft one */
export function edgeMeshes(height, bed, { seed, tall, long }) {
    const from = Math.min(EDGE.most, (EDGE.from * bed.deep) / bed.wide), line = Array.from({ length: EDGE.many + 1 }, (_, i) => {
        const t = i / EDGE.many, { x, z } = rim(bed, seed, Math.PI * (1 - from - (1 - 2 * from) * t)), sunk = Math.max(0, 1 - Math.min(t, 1 - t) / EDGE.sinks), px = bed.x + x, pz = bed.z + z;
        return { x: px, z: pz, top: height(px, pz) + tall * (0.86 - 0.8 * sunk * sunk) };
    });
    return { stones: stonesAlong(line, { tall, long, start: seed * 1.7 }), shade: shadeAlong(height, line, 0.2, 0.42) };
}

/** The grass that stands before it and at its sides: tufts, each towards the child, so that none is cut where the edge runs away from them; low at both sides and running out into the ground.
 *  long: how much of its picture (turf.js) goes on over so many units; part: as for bedMesh. -> a mesh with `edges` */
export function turfMesh(height, bed, { seed, tall, long, tint = [1, 1, 1], part = 1 }) {
    const own = { ...bed, wide: bed.wide * part, deep: bed.deep * part }, [from, to] = TURF.round, chance = (n) => { const far = Math.sin(n * 127.1 + seed * 9.7) * 43758.5453; return far - Math.floor(far); };
    const many = Math.round(((own.wide + own.deep) * (to - from)) / TURF.apart), positions = [], uvs = [], colors = [];
    const tufts = Array.from({ length: many }, (_, i) => {
        const angle = Math.PI * (from + ((to - from) * (i + 0.6 * chance(i))) / many), { x, z } = rim(own, seed, angle), wide = (TURF.wide[0] + (TURF.wide[1] - TURF.wide[0]) * chance(i + 20)) * (1 - TURF.less * Math.cos(angle) ** 2);
        return { x: bed.x + x * TURF.out + TURF.beside * wide * Math.cos(angle), z: bed.z + z * TURF.out + TURF.sway * (chance(i + 60) - 0.4), wide, high: tall * (0.55 + 0.45 * chance(i + 40)), at: chance(i + 80) };
    }).sort((one, other) => one.z - other.z);
    for (const { x, z, wide, high, at } of tufts) {
        const knot = (column, row) => {
            const share = column / BLADES.across, up = BLADES.up[row], seen = row && column % BLADES.across ? 1 : 0, px = x + (share - 0.5) * wide;
            return { at: [px, height(px, z) + OVER + up * high * (0.5 + 0.5 * Math.sin(Math.PI * share)), z], uv: [at + (share * wide) / long, 1 - BLADES.rim - (1 - 2 * BLADES.rim) * up], colour: [...tint.map((one) => one * seen), seen] };
        };
        for (let row = 1; row < BLADES.up.length; row++) for (let column = 1; column <= BLADES.across; column++) {
            const [a, b, c, d] = [knot(column - 1, row - 1), knot(column, row - 1), knot(column - 1, row), knot(column, row)];
            for (const one of [a, b, c, b, d, c]) { positions.push(...one.at); uvs.push(...one.uv); colors.push(...one.colour); }
        }
    }
    return { positions, uvs, colors };
}

/** How high the earth stands over the grass at a place of the bed (from its middle), so that a plant stands on it. */
export function heapAt(high, bed, x, z) {
    const { across, down } = placeIn(bed, x, z);
    return high * heaped(across * 2, down * 2);
}
