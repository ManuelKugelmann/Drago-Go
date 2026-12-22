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
 * The cells of the land grid as few rectangles of one class each: a run of like cells in a row, joined with the same
 * run in the rows below. cells: side² numbers (classes.js), row after row from the north-west. range: [i0, j0, i1, j1],
 * the cells looked at (i east, j south, the second pair is the first cell beyond).
 * -> [{ code, i0, j0, i1, j1 }]
 */
export function rectangles(cells, side, [i0, j0, i1, j1] = [0, 0, side, side]) {
    const done = [];
    let open = new Map(); // 'from/to/code' -> the rectangle that reached the row above
    for (let j = j0; j < j1; j++) {
        const reaching = new Map();
        for (let i = i0; i < i1;) {
            const code = cells[j * side + i];
            let end = i + 1;
            while (end < i1 && cells[j * side + end] === code) end++;
            if (code) {
                const key = `${i}/${end}/${code}`, rectangle = open.get(key) ?? { code, i0: i, j0: j, i1: end, j1: j };
                rectangle.j1 = j + 1;
                open.delete(key);
                reaching.set(key, rectangle);
            }
            i = end;
        }
        done.push(...open.values());
        open = reaching;
    }
    return [...done, ...open.values()];
}
