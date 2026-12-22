// Ways and streams -> the lines of the offline base map: stretches joined to long lines, fewer points, cut where
// two pieces meet. Pure. Points are [x, y] in units of the whole map (see project.mjs): `extent` units a piece.
// Stretches in tunnels must be left out before any of this: the file has no mark for them, and the game would
// draw them on the land.

const keyOf = ([x, y]) => `${x}/${y}`;

/**
 * The survey gives a road as many short stretches. Two stretches of one class that meet end to end – and nothing
 * else of that class ends there – become one line, so there are fewer starts to store and fewer points survive.
 * lines: [{ code, points }] -> the same form, joined
 */
export function joined(lines) {
    const out = [];
    for (const code of new Set(lines.map((line) => line.code))) {
        const own = lines.filter((line) => line.code === code && line.points.length > 1).map((line) => line.points);
        const ends = new Map(); // a point -> how many stretches end there
        for (const points of own) for (const end of [points[0], points.at(-1)]) ends.set(keyOf(end), (ends.get(keyOf(end)) ?? 0) + 1);
        const waiting = new Map(); // a point where exactly two meet -> the line that ends there and waits for the other
        const done = new Set();
        for (let points of own) {
            for (let other; (other = [points[0], points.at(-1)].map((end) => ends.get(keyOf(end)) === 2 && waiting.get(keyOf(end))).find(Boolean));) {
                const at = keyOf(waiting.get(keyOf(points[0])) === other ? points[0] : points.at(-1));
                for (const end of [other[0], other.at(-1)]) if (waiting.get(keyOf(end)) === other) waiting.delete(keyOf(end));
                done.delete(other);
                // turned so that the first ends where they meet and the second starts there
                const first = keyOf(other.at(-1)) === at ? other : [...other].reverse(), second = keyOf(points[0]) === at ? points : [...points].reverse();
                points = [...first, ...second.slice(1)];
            }
            done.add(points);
            if (keyOf(points[0]) === keyOf(points.at(-1))) continue; // a closed round waits for nobody
            for (const end of [points[0], points.at(-1)]) if (ends.get(keyOf(end)) === 2) waiting.set(keyOf(end), points);
        }
        for (const points of done) out.push({ code, points });
    }
    return out;
}

/** Fewer points: none is left out that lies more than `gap` units off the stretch between the points kept (Douglas–Peucker). */
export function thinned(points, gap) {
    if (points.length < 3) return points;
    const keep = new Uint8Array(points.length), stack = [[0, points.length - 1]];
    keep[0] = keep[points.length - 1] = 1;
    while (stack.length) {
        const [from, to] = stack.pop(), [ax, ay] = points[from], [bx, by] = points[to], square = (bx - ax) ** 2 + (by - ay) ** 2;
        let far = gap, at = -1;
        for (let n = from + 1; n < to; n++) {
            const [x, y] = points[n];
            // to the stretch itself, not to the endless line through it: a way that turns back keeps its far end
            const along = square ? Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / square)) : 0;
            const away = Math.hypot(x - ax - (bx - ax) * along, y - ay - (by - ay) * along);
            if (away > far) { far = away; at = n; }
        }
        if (at >= 0) { keep[at] = 1; stack.push([from, at], [at, to]); }
    }
    return points.filter((_, n) => keep[n]);
}

/**
 * Cuts a line where it passes from one piece into the next and hands each piece its part, in whole units from the
 * piece's north-west corner. Both parts hold the point on the edge, so the line goes on without a gap.
 * -> [{ x, y, points }]
 */
export function cutIntoPieces(points, extent) {
    const parts = [];
    let part = null;
    const add = (x, y, point) => {
        if (!part || part.x !== x || part.y !== y) parts.push(part = { x, y, points: [] });
        const local = [Math.round(point[0] - x * extent), Math.round(point[1] - y * extent)];
        const last = part.points.at(-1);
        if (!last || last[0] !== local[0] || last[1] !== local[1]) part.points.push(local);
    };
    for (let n = 1; n < points.length; n++) {
        const [ax, ay] = points[n - 1], [bx, by] = points[n];
        // where this stretch crosses the edges between pieces, from its start to its end
        const stops = [0, 1];
        for (const [from, to] of [[ax, bx], [ay, by]]) {
            for (let edge = Math.floor(Math.min(from, to) / extent) + 1; edge * extent < Math.max(from, to); edge++) stops.push((edge * extent - from) / (to - from));
        }
        stops.sort((a, b) => a - b);
        for (let s = 1; s < stops.length; s++) {
            const [t0, t1] = [stops[s - 1], stops[s]];
            if (t1 === t0 && stops.length > 2) continue;
            const at = (t) => [ax + (bx - ax) * t, ay + (by - ay) * t], middle = at((t0 + t1) / 2);
            const x = Math.floor(middle[0] / extent), y = Math.floor(middle[1] / extent);
            add(x, y, at(t0));
            add(x, y, at(t1));
        }
    }
    return parts.filter((one) => one.points.length > 1);
}
