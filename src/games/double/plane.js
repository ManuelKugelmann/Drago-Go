// "Schneeball-Doppel": the field lies on the floor and is seen at a slant, so a finger's place in the window is not its place on
// the field. Four marks of the field whose places are known both ways give the map between the two. Pure.

/** Solves rows · x = right by elimination. -> x, or null where the rows do not decide it. */
function solve(rows, right) {
    const n = right.length, all = rows.map((row, at) => [...row, right[at]]);
    for (let column = 0; column < n; column++) {
        let best = column;
        for (let row = column + 1; row < n; row++) if (Math.abs(all[row][column]) > Math.abs(all[best][column])) best = row;
        if (Math.abs(all[best][column]) < 1e-12) return null;
        [all[column], all[best]] = [all[best], all[column]];
        for (let row = 0; row < n; row++) {
            if (row === column) continue;
            const times = all[row][column] / all[column][column];
            for (let at = column; at <= n; at++) all[row][at] -= times * all[column][at];
        }
    }
    return all.map((row, at) => row[n] / row[at]);
}

/**
 * The map of a plane seen at a slant: `seen` are four points in the window, `lying` the same four on the plane, no three of them
 * in one line. -> (x, y) => [u, v] on the plane, or null for a point of the window that shows nothing of the plane (at or beyond
 * the line where it runs out of sight). Null as a whole where the four points do not make a map.
 */
export function planeMap(seen, lying) {
    const rows = [], right = [];
    seen.forEach(([x, y], at) => {
        const [u, v] = lying[at];
        rows.push([x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]);
        right.push(u, v);
    });
    const found = solve(rows, right);
    if (!found) return null;
    const [a, b, c, d, e, f, g, h] = found;
    const side = Math.sign(g * seen[0][0] + h * seen[0][1] + 1); // the marks lie on the side that is seen
    return (x, y) => {
        const deep = g * x + h * y + 1;
        return deep * side > 1e-9 ? [(a * x + b * y + c) / deep, (d * x + e * y + f) / deep] : null;
    };
}

/** The side of the field a point lies nearest to: its place counted from the field's middle, x to the right and y towards the child. */
export function sideOf([x, y]) {
    if (Math.abs(x) > Math.abs(y)) return x < 0 ? 'left' : 'right';
    return y < 0 ? 'up' : 'down';
}
