// Measured heights -> the heights of a piece of the offline base map: whole steps at the corners of its height
// cells. Pure. The measured heights come as tiles of metres (heightsOf in src/map/three/relief.js makes them from
// the pictures the game fetches too).

/**
 * The measured heights, tile by tile. px: values along one side of a tile.
 * -> { add(x, y, heights), at(u, v) }: at() gives the metres at a place in tiles (the whole part is the tile, u east,
 * v south), between the four values around it; null where one of them was not measured.
 */
export function createMeasured(px) {
    const tiles = new Map(); // 'x/y' -> px² metres, row after row from the north-west
    const value = (column, row) => tiles.get(`${Math.floor(column / px)}/${Math.floor(row / px)}`)?.[(row - Math.floor(row / px) * px) * px + column - Math.floor(column / px) * px];
    return {
        add(x, y, heights) {
            if (heights.length !== px * px) throw new Error(`height tile ${x}/${y}: ${heights.length} values, ${px * px} expected`);
            tiles.set(`${x}/${y}`, heights);
        },
        at(u, v) {
            // a value stands for the middle of its little square
            const column = u * px - 0.5, row = v * px - 0.5, i = Math.floor(column), j = Math.floor(row), fx = column - i, fy = row - j;
            const [a, b, c, d] = [value(i, j), value(i + 1, j), value(i, j + 1), value(i + 1, j + 1)];
            if ([a, b, c, d].some((each) => each === undefined)) return null;
            return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
        }
    };
}

/**
 * The heights of one piece. side: height cells along one side. step: metres one whole number stands for.
 * metresAt(i, j): the measured metres at corner i, j (0 … side, i east, j south), or null.
 * inside(i, j): whether land of Bavaria touches that corner. Heights beyond the border come from other surveys with
 * their own terms, so they are not taken: such a corner, like one that was not measured, gets the height of the
 * nearest corner that counts (0 when the piece has none).
 * -> Int16Array of (side + 1)² steps, row after row from the north-west
 */
export function cornerSteps({ side, step, metresAt, inside }) {
    const across = side + 1, steps = new Int16Array(across * across), known = new Uint8Array(across * across);
    let front = [];
    for (let j = 0; j < across; j++) {
        for (let i = 0; i < across; i++) {
            const metres = inside(i, j) ? metresAt(i, j) : null;
            if (metres === null) continue;
            steps[j * across + i] = Math.round(metres / step);
            known[j * across + i] = 1;
            front.push(j * across + i);
        }
    }
    // outwards from the corners that count, one ring of neighbours after the other
    while (front.length) {
        const next = [];
        for (const at of front) {
            const i = at % across, j = Math.floor(at / across);
            for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
                const to = (j + dj) * across + i + di;
                if (i + di < 0 || i + di >= across || j + dj < 0 || j + dj >= across || known[to]) continue;
                steps[to] = steps[at];
                known[to] = 1;
                next.push(to);
            }
        }
        front = next;
    }
    return steps;
}
