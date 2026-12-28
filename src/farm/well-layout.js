// Where pump, dragon and buckets stand in the yard, on the hill of data/schoolway.js, for every shape of a window. Units of the hill: x to the right, z towards the child. Pure.
import { MOST_BUCKETS } from '../data/pump.js';

const IN_A_ROW = 5; // five are seen at once, without counting
const SHAPES = {
    upright: { dragon: [-1.18, -1.35], pump: [0.72, -1.5], rows: { x: 0, z: -0.32, wide: 0.78, deep: 0.76 }, bucket: 0.62 },
    wide: { dragon: [-3.7, 1.5], pump: [-1.6, 1.3], rows: { x: 1.8, z: 0.9, wide: 0.88, deep: 0.95 }, bucket: 0.72 },
};
const PUMP = { high: 2.3, spout: 0.22 }; // units; so far left of its post water falls, as a share of its height
const NARROW = 4.5, WIDE_FROM = 11.5; // units an upright window shows on a phone; from here on there is room for the buckets beside the pump

/** seen: the window in the plane z = 0 { left, right }; nearer: how far all of it stands towards the child, where words cover the back of the yard. -> { dragon: [x, z], pump: { x, z, high }, under: [x, z] of the bucket that is filled, spots: [[x, z]] of the full ones, bucket: how high one is } */
export function yardIn(seen, nearer = 0) {
    const across = seen.right - seen.left, wide = across > WIDE_FROM, shape = SHAPES[wide ? 'wide' : 'upright'], more = wide ? Math.min(1.25, across / 14.4) : Math.min(1.3, across / NARROW), { rows } = shape;
    const [x, far] = shape.pump, z = far + nearer, high = PUMP.high * (wide ? 1 : Math.min(1, more)), bucket = shape.bucket * Math.min(1, more), under = [x * more - high * PUMP.spout, z + 0.12];
    const spots = Array.from({ length: MOST_BUCKETS }, (_, i) => [rows.x * more + ((i % IN_A_ROW) - (IN_A_ROW - 1) / 2) * rows.wide * Math.min(1, more), rows.z + nearer + Math.floor(i / IN_A_ROW) * rows.deep]);
    return { wide, dragon: [shape.dragon[0] * more, shape.dragon[1] + nearer], pump: { x: x * more, z, high }, under, spots, bucket };
}
