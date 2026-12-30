// Where well, dragon and buckets stand in the yard, on the hill of data/schoolway.js, for every shape of a window. Units of the hill: x to the right, z towards the child. Pure.
import { MOST_BUCKETS, YARDS } from '../data/well.js';
import { stepOf } from './ground.js';

const IN_A_ROW = 5; // five are seen at once, without counting
const BESIDE = 5.4; // columns: a third row has no room under two others in a low window; it goes on beside the first
const HIGH = 2.6; // units: a young dragon beside it is 1.9
const WIDE_FROM = 11.5; // units a window shows: from here on there is room for the buckets beside the well

/**
 * seen: the window in the plane z = 0 { left, right }; nearer: how far well, dragon and buckets stand towards the child, where words cover the back of the yard.
 * -> { dragon: [x, z], well: { x, z, high }, spots: [[x, z]] of the full buckets, bucket: how high one is, steps: as stepOf of ground.js, path, plants: as in data/well.js }
 */
export function yardIn(seen, nearer = 0) {
    const across = seen.right - seen.left, wide = across > WIDE_FROM, yard = YARDS[wide ? 'wide' : 'upright'], more = Math.min(yard.most, across / yard.across), small = Math.min(1, more), { rows } = yard, [x, far] = yard.well;
    const column = (i) => (i % IN_A_ROW) + (wide && i >= 2 * IN_A_ROW ? BESIDE : 0), row = (i) => (wide ? Math.floor(i / IN_A_ROW) % 2 : Math.floor(i / IN_A_ROW));
    return {
        dragon: [yard.dragon[0] * more, yard.dragon[1] + nearer],
        well: { x: x * more, z: far + nearer, high: HIGH * (wide ? 1 : small) },
        spots: Array.from({ length: MOST_BUCKETS }, (_, i) => [rows.x * more + (column(i) - (IN_A_ROW - 1) / 2) * rows.wide * small, rows.z + nearer + row(i) * rows.deep]),
        bucket: yard.bucket * small,
        steps: yard.steps.map(stepOf),
        path: yard.path.map(([left, z]) => [left * more, z]),
        plants: yard.plants.map((plant) => ({ ...plant, x: plant.x * more })),
    };
}
