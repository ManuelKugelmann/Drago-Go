// How a bare tree grows, as numbers (pure): one leading shoot that swings a little from side to side, and at its bends, always on the outer side, the next shoots, which do the same, each with a pointed end.
// Drawn by view/solid/twigs.js.

/**
 * By level, the leading shoot first: how many bends it has, how far it turns at each, how much it goes back to the sky after each, at which angle its own shoots leave it (radians),
 * how long those are beside it, and how thick beside the place they leave.
 */
const GROWTH = [
    { bends: 7, turns: 0.24, up: 0.10, leaves: 0.80, long: 0.62, thick: 0.78 },
    { bends: 5, turns: 0.30, up: 0.13, leaves: 0.72, long: 0.54, thick: 0.74 },
    { bends: 5, turns: 0.34, up: 0.12, leaves: 0.66, long: 0.52, thick: 0.80 },
    { bends: 3, turns: 0.30, up: 0.08 }
];
/** Air at the edges of the picture. */
const EDGE = 0.03;

/**
 * seed: which one. root: where it begins, in shares of the picture, y down. wide: how thick it is there. from: at which bend its first shoot leaves (a whole tree has a stem first). open: how much farther its shoots
 * lean out than those of a bough. deep: how many levels. fine: of the last shoots only so many, 0 .. 1.
 * -> [{ level, points: [[x, y]], half: [half the width there] }], thicker ones first, as large as the picture allows
 */
export function bough(seed, { root = [0.5, 0.995], turn = 0, wide = 0.05, from = 1, open = 1, deep = GROWTH.length, fine = 1 }) {
    let step = seed;
    const chance = () => { step = (step * 16807 + 11) % 2147483647; return step / 2147483647; }, all = [], SKY = -Math.PI / 2;
    const grow = (start, way, length, half, level, first, side) => {
        const { bends, turns, up, leaves, long, thick } = GROWTH[level], points = [start], halves = [half], shoots = [];
        for (let i = 1; i <= bends; i++) {
            const [x, y] = points.at(-1), part = (length / bends) * (0.85 + 0.3 * chance());
            points.push([x + Math.cos(way) * part, y + Math.sin(way) * part]);
            halves.push(half * (0.06 + 0.94 * (1 - i / bends) ** 0.85));
            side = -side;
            if (level + 1 < deep && i >= first && (level + 2 < deep || i === bends || chance() < fine)) shoots.push({ at: i, way: way + side * leaves * open * (0.8 + 0.4 * chance()), side, long: length * long * (1.12 - 0.72 * (i / bends)) * (0.8 + 0.4 * chance()), half: Math.max(halves[i], halves[i - 1] * 0.5) * thick });
            way -= side * turns * (0.6 + 0.8 * chance());
            way += (SKY - way) * up;
        }
        all.push({ level, points, half: halves });
        for (const shoot of shoots) grow(points[shoot.at], shoot.way, shoot.long, shoot.half, level + 1, 1, shoot.side);
    };
    grow([0, 0], SKY + turn, 1, 1, 0, from, chance() < 0.5 ? 1 : -1);
    const every = all.flatMap(({ points }) => points), size = Math.min((Math.min(root[0], 1 - root[0]) - EDGE) / Math.max(...every.map(([x]) => Math.abs(x))), (root[1] - EDGE) / Math.max(...every.map(([, y]) => -y)));
    return all.map(({ level, points, half }) => ({ level, points: points.map(([x, y]) => [root[0] + x * size, root[1] + y * size]), half: half.map((one) => (one * wide) / 2) })).sort((a, b) => a.level - b.level);
}

/** The line through the points of a shoot without corners: between two of them `parts` pieces. -> [{ at: [x, y], half, way: [x, y] }] */
export function smooth({ points, half }, parts) {
    const at = (i) => points[Math.max(0, Math.min(points.length - 1, i))], all = [];
    for (let i = 0; i < points.length - 1; i++) for (let part = 0; part < parts + (i === points.length - 2 ? 1 : 0); part++) {
        const t = part / parts, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
        const spot = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
        const goes = (k) => 0.5 * (c[k] - a[k] + 2 * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t + 3 * (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t), along = Math.hypot(goes(0), goes(1)) || 1;
        all.push({ at: [spot(0), spot(1)], half: half[i] + (half[i + 1] - half[i]) * t, way: [goes(0) / along, goes(1) / along] });
    }
    return all;
}
