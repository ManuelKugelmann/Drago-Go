// Shapes of a land that is made up, as the map needs them to know where one can walk (lands.js), and those who draw it (scripts/area/invent/): round blots with a rim that swings,
// and bands along a line. In metres, x east, y north. Always the same for the same number. Pure.

/** 0..1 for whole numbers. */
export function chance(...numbers) {
    let a = 0x9e3779b9;
    for (const n of numbers) { a = Math.imul(a ^ (n | 0), 0x85ebca6b); a ^= a >>> 13; a = Math.imul(a, 0xc2b2ae35); a ^= a >>> 16; }
    return (a >>> 0) / 4294967296;
}

/** How far the rim of a blot is from its middle in this direction. rough: 0 is a circle */
export function rimOf({ r, rough = 0.2, seed = 1 }, turn) {
    let share = 1;
    for (let k = 2; k <= 6; k++) share += (rough / k) * 2 * (chance(seed, k) - 0.2) * Math.sin(k * turn + 6.283 * chance(seed, k, 7));
    return r * share;
}

/** So many metres a point lies outside a blot or a band; less than 0: inside. */
export const outside = (one, x, y) => (one.line ? awayFromLine(x, y, one.line) - one.half : Math.hypot(x - one.x, y - one.y) - rimOf(one, Math.atan2(y - one.y, x - one.x)));

/** The box around a line, known after the first time. */
const boxes = new WeakMap();
function boxOf(line) {
    if (!boxes.has(line)) boxes.set(line, line.reduce(([a, b, c, d], [x, y]) => [Math.min(a, x), Math.min(b, y), Math.max(c, x), Math.max(d, y)], [Infinity, Infinity, -Infinity, -Infinity]));
    return boxes.get(line);
}
/** How far a point is at least from a line: from the box around it. */
export const atLeastFrom = (x, y, line) => { const [a, b, c, d] = boxOf(line); return Math.hypot(Math.max(0, a - x, x - c), Math.max(0, b - y, y - d)); };
export function awayFromLine(x, y, line) {
    let best = Infinity;
    for (let i = 1; i < line.length; i++) {
        const [ax, ay] = line[i - 1], dx = line[i][0] - ax, dy = line[i][1] - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
        best = Math.min(best, Math.hypot(ax + t * dx - x, ay + t * dy - y));
    }
    return best;
}
