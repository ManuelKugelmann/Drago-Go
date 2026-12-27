// The shadow a painted thing throws where it touches the ground: under every leg of a rack, along the edge of a base, and nowhere between. It is worked out of the
// outline of its picture. Dark and narrow at the foot itself, soft and wide around that, a little to the side the light does not come from. Pure.
const REACH = 0.2; // of its height: what ends higher over the ground than that does not stand on it
const ROOM = 0.24; // of its height: so much room for the shadow at the sides and below
const LAYERS = [ // shares of its height: how soft, sideways and up; how far before the foot its middle lies. aside: how far of the way to the side
    { wide: 0.01, high: 0.008, before: 0, dark: 0.75, aside: 0 },
    { wide: 0.04, high: 0.02, before: 0.012, dark: 0.6, aside: 0.4 },
    { wide: 0.1, high: 0.045, before: 0.035, dark: 0.5, aside: 1 },
];

/** A row of numbers made soft: every one spread as a bell so wide. step: from one of the row to the next, count: of them, from: the first. into: all 0 there. */
function soften(values, into, from, step, count, bell) {
    const reach = (bell.length - 1) / 2;
    for (let i = 0; i < count; i++) {
        const value = values[from + i * step];
        if (value === 0) continue; // most of them
        const last = Math.min(reach, count - 1 - i);
        for (let k = Math.max(-reach, -i); k <= last; k++) into[from + (i + k) * step] += value * bell[k + reach];
    }
}
function bellOf(soft) {
    const reach = Math.max(1, Math.ceil(soft * 2.5)), bell = Array.from({ length: 2 * reach + 1 }, (_, i) => Math.exp(-(((i - reach) / Math.max(0.4, soft)) ** 2) / 2));
    const all = bell.reduce((sum, one) => sum + one, 0);
    return Float32Array.from(bell, (one) => one / all);
}

/** alpha: how much of every spot is thing, 0..255, row by row. ground: the row its foot stands on. sunk: what is lower than that lies in the ground and is not seen. -> for every column the row in which it touches the ground, or -1 */
export function touches(alpha, wide, high, ground, sunk = false) {
    return Array.from({ length: wide }, (_, column) => {
        for (let row = sunk ? Math.min(high, ground) - 1 : high - 1; row >= ground - REACH * high; row--) if (alpha[row * wide + column] > 127) return row;
        return -1;
    });
}

/** aside: how far the shadow reaches to the right (left: less than 0), as a share of its height. -> { dark: 0..255 for every spot, wide, high, left: columns it begins before those of the picture, top: rows it begins after those of the picture } */
export function footprint(alpha, wide, high, ground, aside = 0, sunk = false) {
    const room = Math.ceil(ROOM * high), top = Math.max(0, Math.floor(ground - REACH * high)), across = wide + 2 * room, down = high - top + room, feet = touches(alpha, wide, high, ground, sunk);
    if (feet.every((row) => row < 0)) return null;
    const light = new Float32Array(across * down).fill(1), first = Math.min(...feet.filter((row) => row >= 0)) - top;
    for (const layer of LAYERS) {
        const marks = new Float32Array(across * down), half = new Float32Array(across * down), done = new Float32Array(across * down);
        const to = Math.round(layer.aside * aside * high), before = Math.round(layer.before * high), sideways = bellOf(layer.wide * high), upwards = bellOf(layer.high * high), full = 1 / upwards[(upwards.length - 1) / 2]; // full: a long edge is as dark as the layer says
        feet.forEach((row, column) => { const x = column + room + to; if (row >= 0 && x >= 0 && x < across) marks[(row - top + before) * across + x] = full; });
        for (let y = first; y < down - room + before; y++) soften(marks, half, y * across, 1, across, sideways); // only there it is touched
        for (let x = 0; x < across; x++) soften(half, done, x, across, down, upwards);
        for (let i = 0; i < light.length; i++) light[i] *= 1 - layer.dark * Math.min(1, done[i]);
    }
    return { dark: Uint8ClampedArray.from(light, (one) => (1 - one) * 255), wide: across, high: down, left: room, top };
}
