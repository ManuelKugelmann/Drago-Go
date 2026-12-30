// The outlines of the holes in a net of points (field.js): where a point in a hole and one in the ground lie side by side, the edge goes between them, nearer to the one that is nearer to it. Pure.

const NEXT = [ // which of a square's sides (0 top, 1 right, 2 bottom, 3 left) an outline comes in by and goes out by, for its open corners: 1 upper left, 2 upper right, 4 lower right, 8 lower left
    [], [[0, 3]], [[1, 0]], [[1, 3]], [[2, 1]], [[0, 3], [2, 1]], [[2, 0]], [[2, 3]], [[3, 2]], [[0, 2]], [[1, 0], [3, 2]], [[1, 2]], [[3, 1]], [[0, 1]], [[3, 0]], [],
];
const JOINED = { 5: [[0, 1], [2, 3]], 10: [[3, 0], [1, 2]] }; // two open corners that meet in the middle

/**
 * points: how far each point is from the edge, less than nought in a hole, row by row; wide, high: how many. Beyond them all is ground.
 * -> closed rings of [x, y] in steps of the net: clockwise round a hole, the other way round ground that stands in one
 */
export function outlines(points, wide, high) {
    const row = wide + 2, far = (i, j) => (i < 0 || j < 0 || i >= wide || j >= high ? 1 : points[j * wide + i]);
    const ways = new Map(); // side of a square -> the side the outline goes on to. A side is counted by the point it begins at: twice its number, and one more for a side that goes down
    const sideOf = (i, j, side) => { const at = (j + 1 + (side === 2)) * row + i + 1 + (side === 1); return at * 2 + (side & 1); };
    for (let j = -1; j < high; j++) {
        let left = (far(-1, j) < 0) + 8 * (far(-1, j + 1) < 0);
        for (let i = -1; i < wide; i++) {
            const upper = far(i + 1, j), lower = far(i + 1, j + 1), open = left + 2 * (upper < 0) + 4 * (lower < 0);
            left = (upper < 0) + 8 * (lower < 0);
            if (open === 0 || open === 15) continue;
            const joined = JOINED[open] && far(i, j) + upper + far(i, j + 1) + lower < 0;
            for (const [from, to] of joined ? JOINED[open] : NEXT[open]) ways.set(sideOf(i, j, from), sideOf(i, j, to));
        }
    }
    const pointOn = (side) => {
        const at = side >> 1, i = at % row - 1, j = Math.floor(at / row) - 1, down = side & 1, a = far(i, j), b = down ? far(i, j + 1) : far(i + 1, j), share = a / (a - b);
        return down ? [i, j + share] : [i + share, j];
    };
    const rings = [];
    for (const first of ways.keys()) {
        if (!ways.has(first)) continue;
        const ring = [];
        for (let side = first; ways.has(side);) { ring.push(pointOn(side)); const next = ways.get(side); ways.delete(side); side = next; }
        rings.push(ring);
    }
    return rings;
}

/** The room in a ring: more than nought for a hole, less for ground that stands in one. */
export const roomIn = (ring) => ring.reduce((sum, [x, y], n) => { const [nx, ny] = ring[(n + 1) % ring.length]; return sum + x * ny - nx * y; }, 0) / 2;
