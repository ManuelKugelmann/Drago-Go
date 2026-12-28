// Where well, dragon and buckets stand in the yard, on the hill of data/schoolway.js, for every shape of a window. Units of the hill: x to the right, z towards the child. Pure.
import { MOST_BUCKETS } from '../data/well.js';

const IN_A_ROW = 5; // five are seen at once, without counting
const SHAPES = {
    upright: { dragon: [-1.18, -1.35], well: [0.78, -1.6], rows: { x: 0, z: -0.32, wide: 0.78, deep: 0.76 }, bucket: 0.62 },
    wide: { dragon: [-3.7, 1.5], well: [-1.35, 1.2], rows: { x: 1.8, z: 0.9, wide: 0.88, deep: 0.95 }, bucket: 0.72 },
};
const HIGH = 2.6; // units: a young dragon beside it is 1.9
const NARROW = 4.5, WIDE_FROM = 11.5; // units an upright window shows on a phone; from here on there is room for the buckets beside the well

/** seen: the window in the plane z = 0 { left, right }; nearer: how far all of it stands towards the child, where words cover the back of the yard. -> { dragon: [x, z], well: { x, z, high }, spots: [[x, z]] of the full ones, bucket: how high one is } */
export function yardIn(seen, nearer = 0) {
    const across = seen.right - seen.left, wide = across > WIDE_FROM, shape = SHAPES[wide ? 'wide' : 'upright'], more = wide ? Math.min(1.25, across / 14.4) : Math.min(1.3, across / NARROW), { rows } = shape;
    const [x, far] = shape.well, high = HIGH * (wide ? 1 : Math.min(1, more)), bucket = shape.bucket * Math.min(1, more);
    const spots = Array.from({ length: MOST_BUCKETS }, (_, i) => [rows.x * more + ((i % IN_A_ROW) - (IN_A_ROW - 1) / 2) * rows.wide * Math.min(1, more), rows.z + nearer + Math.floor(i / IN_A_ROW) * rows.deep]);
    return { wide, dragon: [shape.dragon[0] * more, shape.dragon[1] + nearer], well: { x: x * more, z: far + nearer, high }, spots, bucket };
}
