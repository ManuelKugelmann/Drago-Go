// Areas -> the land grid of the offline base map: every cell gets the class that covers most of it. Pure.
// Each cell is looked at in FINE × FINE points; an area is counted at the points it covers. The survey's areas of
// use lie side by side without overlap, so counting is enough.

/** Points looked at along one side of a cell. 10 × 10 keeps a count within one byte. */
export const FINE = 10;

/**
 * cells: cells along one side of a piece. classes: how many class numbers there are (0 is "nothing").
 * wins: class numbers from the strongest down – who gets a cell when two cover it alike (water and houses first).
 * -> { paint(code, rings), pieces(), cellsOf(x, y) }
 */
export function createPainter({ cells, classes, wins }) {
    const counts = new Map(); // 'x/y' -> for every cell and class, how many of its points are covered
    const countsOf = (x, y) => {
        const key = `${x}/${y}`;
        if (!counts.has(key)) counts.set(key, new Uint8Array(cells * cells * classes));
        return counts.get(key);
    };
    const rank = Array.from({ length: classes }, (_, code) => (wins.includes(code) ? wins.length - wins.indexOf(code) : 0));

    return {
        /**
         * One area of a class. rings: the outer edge, then holes; points [x, y] in cells of the whole map at the
         * pieces' zoom (x east, y south, see project.mjs). What lies in an odd number of rings is inside.
         */
        paint(code, rings) {
            let top = Infinity, bottom = -Infinity;
            for (const ring of rings) for (const [, y] of ring) { top = Math.min(top, y); bottom = Math.max(bottom, y); }
            // rows of points: row r lies at y = (r + 0.5) / FINE
            for (let row = Math.ceil(top * FINE - 0.5); row < bottom * FINE - 0.5; row++) {
                const y = (row + 0.5) / FINE, crossings = [];
                for (const ring of rings) {
                    for (let n = 0, m = ring.length - 1; n < ring.length; m = n++) {
                        const [ax, ay] = ring[n], [bx, by] = ring[m];
                        if ((ay > y) !== (by > y)) crossings.push(ax + ((y - ay) * (bx - ax)) / (by - ay));
                    }
                }
                crossings.sort((a, b) => a - b);
                const j = Math.floor(row / FINE);
                for (let n = 0; n + 1 < crossings.length; n += 2) {
                    // the points of this row between the two crossings: column c lies at x = (c + 0.5) / FINE
                    const from = Math.ceil(crossings[n] * FINE - 0.5), to = Math.ceil(crossings[n + 1] * FINE - 0.5);
                    for (let column = from; column < to;) {
                        const i = Math.floor(column / FINE), end = Math.min(to, (i + 1) * FINE);
                        const px = Math.floor(i / cells), py = Math.floor(j / cells);
                        const own = countsOf(px, py), at = ((j - py * cells) * cells + i - px * cells) * classes + code;
                        own[at] = Math.min(255, own[at] + end - column); // areas of one class on top of each other must not start again at 0
                        column = end;
                    }
                }
            }
        },

        /** The pieces anything was painted on: [{ x, y }], row by row. */
        pieces: () => [...counts.keys()].map((key) => key.split('/').map(Number)).map(([x, y]) => ({ x, y })).sort((a, b) => a.y - b.y || a.x - b.x),

        /** The land grid of a piece: cells² class numbers; 0 where less than half of a cell is covered at all. */
        cellsOf(x, y) {
            const grid = new Uint8Array(cells * cells), own = counts.get(`${x}/${y}`);
            if (!own) return grid;
            for (let cell = 0; cell < grid.length; cell++) {
                let best = 0, most = 0, covered = 0;
                for (let code = 1; code < classes; code++) {
                    const count = own[cell * classes + code];
                    covered += count;
                    if (count > most || (count === most && count > 0 && rank[code] > rank[best])) { best = code; most = count; }
                }
                grid[cell] = covered * 2 >= FINE * FINE ? best : 0;
            }
            return grid;
        }
    };
}
