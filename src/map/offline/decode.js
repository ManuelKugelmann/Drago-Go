// The parts of one piece of the offline base map, from their bytes (already unpacked). Pure. How they are written
// stands in scripts/base-layer/encode.mjs; tests/map-offline.test.mjs holds the two against each other.

/**
 * Heights: (side + 1)² whole numbers, one at every corner of the height cells, row after row from the north-west.
 * Each is stored as what it differs from its neighbours (left + above − upper left), folded so small differences
 * either way are small numbers, all low bytes first and then all high bytes.
 */
export function decodeHeights(bytes, side) {
    const across = side + 1, count = across * across;
    if (bytes.length !== count * 2) throw new Error(`offline map: ${bytes.length} bytes of heights, ${count * 2} expected`);
    const heights = new Int16Array(count);
    for (let j = 0; j < across; j++) {
        for (let i = 0; i < across; i++) {
            const at = j * across + i, folded = bytes[at] | (bytes[count + at] << 8);
            const left = i ? heights[at - 1] : 0, above = j ? heights[at - across] : 0, corner = i && j ? heights[at - across - 1] : 0;
            heights[at] = left + above - corner + ((folded >>> 1) ^ -(folded & 1));
        }
    }
    return heights;
}

/**
 * Lines: how many; then for each its class, how many points, and the points as steps from the one before (the first
 * from the piece's north-west corner), in units of the piece (meta.extent across), x east and y south. Numbers are
 * written seven bits at a time, steps folded as above. -> [{ code, points: [[x, y], …] }]
 */
export function decodeLines(bytes) {
    let at = 0;
    const number = () => {
        let value = 0, shift = 0;
        for (;;) {
            if (at >= bytes.length) throw new Error('offline map: lines end too early');
            const byte = bytes[at++];
            value += (byte & 127) * 2 ** shift;
            if (byte < 128) return value;
            shift += 7;
        }
    };
    const step = () => { const folded = number(); return folded % 2 ? -(folded + 1) / 2 : folded / 2; };
    const lines = [];
    for (let left = number(); left > 0; left--) {
        const code = number(), points = [];
        let x = 0, y = 0;
        for (let more = number(); more > 0; more--) points.push([x += step(), y += step()]);
        lines.push({ code, points });
    }
    return lines;
}

/**
 * The outlines of everything of one class in a grid of cells: every patch as one polygon, its outer edge first and
 * then the holes in it, corners only. Patches that touch at a corner alone are two. cells: wide × high numbers
 * (classes.js), row after row from the north-west. -> [[outer, hole, …], …], points [i, j] in cells, i east, j south
 */
export function outlines(cells, wide, high, code) {
    const is = (i, j) => i >= 0 && j >= 0 && i < wide && j < high && cells[j * wide + i] === code;
    // every edge between the class and something else, walked with the class on the right hand; by where it starts
    const edges = new Map();
    const edge = (i0, j0, i1, j1) => {
        const key = j0 * (wide + 1) + i0;
        edges.set(key, [...(edges.get(key) ?? []), [i1, j1]]);
    };
    for (let j = 0; j < high; j++) {
        for (let i = 0; i < wide; i++) {
            if (!is(i, j)) continue;
            if (!is(i, j - 1)) edge(i, j, i + 1, j);
            if (!is(i + 1, j)) edge(i + 1, j, i + 1, j + 1);
            if (!is(i, j + 1)) edge(i + 1, j + 1, i, j + 1);
            if (!is(i - 1, j)) edge(i, j + 1, i, j);
        }
    }
    const outers = [], holes = [];
    for (const [key, ends] of edges) {
        while (ends.length) {
            const start = [key % (wide + 1), Math.floor(key / (wide + 1))], ring = [];
            let from = start, to = ends.pop(), last = null;
            for (;;) {
                const way = [to[0] - from[0], to[1] - from[1]];
                if (!last || last[0] !== way[0] || last[1] !== way[1]) ring.push(from); // a corner
                last = way;
                if (to[0] === start[0] && to[1] === start[1]) break;
                const next = edges.get(to[1] * (wide + 1) + to[0]);
                // where two patches touch at a corner, the turn to the right stays with this patch
                const at = next.length > 1 ? Math.max(0, next.findIndex(([i, j]) => i - to[0] === -way[1] && j - to[1] === way[0])) : 0;
                [from, to] = [to, next.splice(at, 1)[0]];
            }
            if (last[0] === Math.sign(ring[1][0] - ring[0][0]) && last[1] === Math.sign(ring[1][1] - ring[0][1])) ring.shift(); // the start lay on a straight edge
            let twice = 0;
            for (let n = 0; n < ring.length; n++) { const [a, b] = [ring[n], ring[(n + 1) % ring.length]]; twice += a[0] * b[1] - b[0] * a[1]; }
            (twice > 0 ? outers : holes).push({ ring, size: Math.abs(twice) });
        }
    }
    const inside = (ring, x, y) => {
        let odd = false;
        for (let n = 0, m = ring.length - 1; n < ring.length; m = n++) {
            const [ax, ay] = ring[n], [bx, by] = ring[m];
            if ((ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) odd = !odd;
        }
        return odd;
    };
    // a hole belongs to the smallest patch around it; the cell left of its first edge lies in the hole
    const polygons = outers.sort((a, b) => a.size - b.size).map((outer) => [outer.ring]);
    for (const { ring } of holes) {
        const [a, b] = ring, way = [Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])];
        const x = a[0] + way[0] / 2 + way[1] / 2, y = a[1] + way[1] / 2 - way[0] / 2;
        polygons.find(([outer]) => inside(outer, x, y)).push(ring);
    }
    return polygons;
}

/** Whether a line of points comes into the square of half the width `reach` around 0, 0 – also when it only crosses it. */
export function entersSquare(points, reach) {
    const within = ([x, y]) => Math.abs(x) <= reach && Math.abs(y) <= reach;
    if (points.some(within)) return true;
    for (let n = 1; n < points.length; n++) {
        const [ax, ay] = points[n - 1], [bx, by] = points[n];
        let from = 0, to = 1; // the part of this stretch inside the square, edge by edge
        for (const [start, way] of [[ax, bx - ax], [ay, by - ay]]) {
            if (way === 0) { if (Math.abs(start) > reach) from = 2; continue; }
            const [t0, t1] = [(-reach - start) / way, (reach - start) / way].sort((a, b) => a - b);
            from = Math.max(from, t0);
            to = Math.min(to, t1);
        }
        if (from <= to) return true;
    }
    return false;
}
