// From one painted pose to another: matching points in both pictures say where every spot of the dragon goes, both
// pictures bend towards each other and the second fades in over the first. Pure. Places are shares of a cell of the
// sheet, seen from the middle of the dragon's lower edge, y down.

/** The poses lie on one line, neighbours turn into each other: who wants to get from one end to the other passes those between. */
export const LINE = ['sleep', 'sit', 'stand', 'hungry'];
// between two neighbours: seconds, the points that match (a tail only where both hold it up), when the second picture fades in (share of the way), and its way
const WAYS = [
    { from: 'sit', to: 'sleep', seconds: 0.6, fade: 0.62, points: ['horn', 'eye', 'snout', 'chin', 'nape', 'haunch', 'hand', 'belly'] },
    { from: 'stand', to: 'sit', seconds: 0.45, fade: 0.5, points: ['horn', 'eye', 'snout', 'chin', 'nape', 'chest', 'hand', 'wingTop', 'wingTip', 'haunch', 'foot', 'tail'] },
    { from: 'stand', to: 'hungry', seconds: 0.45, fade: 0.5, points: ['horn', 'eye', 'snout', 'chin', 'nape', 'chest', 'wingTop', 'wingTip', 'haunch', 'foot', 'tail'] },
];
const SOFT = 0.0045; // how much a point may give way so the picture stays smooth
const HELD = [[-0.65, -1], [0.65, -1], [-0.65, 0.15], [0.65, 0.15]]; // far corners that stay where they are
const NET = 14;

const smooth = (t) => { const s = Math.min(1, Math.max(0, t)); return s * s * (3 - 2 * s); };

/** at: a place on the line. -> null on a pose, else { from, to, t }, t: 0..1 */
export function morphAt(at) {
    const below = Math.floor(at), t = at - below;
    if (t < 1e-6) return null;
    const { from, to } = WAYS[below];
    return { from, to, t: from === LINE[below] ? t : 1 - t };
}

/** Goes on along the line towards the pose; times: how much faster than usual. */
export function towardsPose(at, cell, dt, times = 1) {
    const goal = LINE.indexOf(cell), up = goal > at;
    if (at === goal) return at;
    const { seconds } = WAYS[up ? Math.floor(at) : Math.ceil(at) - 1], by = (dt * times) / seconds;
    return up ? Math.min(goal, at + by) : Math.max(goal, at - by);
}

/** How much of the way is gone, and how solid the two pictures are. */
export function blendOf({ from, to, t }) {
    const { fade } = WAYS.find((way) => way.from === from && way.to === to);
    return { gone: smooth(t), first: 1 - smooth((t - fade) / 0.12), second: smooth((t - fade + 0.08) / 0.13) };
}

function solve(rows) { // Gauss; the last two columns are the right-hand sides
    const n = rows.length;
    for (let c = 0; c < n; c++) {
        let best = c;
        for (let r = c + 1; r < n; r++) if (Math.abs(rows[r][c]) > Math.abs(rows[best][c])) best = r;
        [rows[c], rows[best]] = [rows[best], rows[c]];
        for (let r = 0; r < n; r++) {
            if (r === c) continue;
            const by = rows[r][c] / rows[c][c];
            if (by) for (let k = c; k < n + 2; k++) rows[r][k] -= by * rows[c][k];
        }
    }
    return rows.map((row, i) => [row[n] / row[i], row[n + 1] / row[i]]);
}

const bump = (dx, dy) => { const d = dx * dx + dy * dy; return d > 0 ? d * Math.log(d) : 0; };

/** A smooth field (thin plate spline) that takes the points a to the points b. -> ([x, y]) => [dx, dy] */
export function fieldOf(a, b) {
    const at = [...a, ...HELD], to = [...b, ...HELD], n = at.length;
    const weights = solve([
        ...at.map(([x, y], r) => [...at.map(([u, v], c) => bump(x - u, y - v) + (r === c ? SOFT : 0)), 1, x, y, to[r][0] - x, to[r][1] - y]),
        ...[() => 1, ([x]) => x, ([, y]) => y].map((of) => [...at.map(of), 0, 0, 0, 0, 0]),
    ]);
    return ([x, y]) => {
        let dx = weights[n][0] + weights[n + 1][0] * x + weights[n + 2][0] * y, dy = weights[n][1] + weights[n + 1][1] * x + weights[n + 2][1] * y;
        for (let i = 0; i < n; i++) { const share = bump(x - at[i][0], y - at[i][1]); dx += share * weights[i][0]; dy += share * weights[i][1]; }
        return [dx, dy];
    };
}

/** boxes: { cell: [left, top, right, bottom] }, points: { cell: { name: [x, y] } }, shares of the cell. -> { first, second }: the fields of both pictures */
export function fieldsBetween(boxes, points, { from, to }) {
    const names = WAYS.find((way) => way.from === from && way.to === to).points.filter((name) => points[from][name] && points[to][name]);
    const placed = (cell) => { const [left, , right, bottom] = boxes[cell]; return names.map((name) => { const [x, y] = points[cell][name]; return [x - (left + right) / 2, y - bottom]; }); };
    const a = placed(from), b = placed(to);
    return { first: fieldOf(a, b), second: fieldOf(b, a) };
}

/** A net over the picture of a pose. -> { points: places, shares: where in the box (0..1), triangles } */
export function netOver([left, top, right, bottom]) {
    const points = [], shares = [], triangles = [];
    for (let r = 0; r <= NET; r++) for (let c = 0; c <= NET; c++) {
        const u = c / NET, v = r / NET;
        shares.push([u, v]);
        points.push([(u - 0.5) * (right - left), (v - 1) * (bottom - top)]);
        if (r < NET && c < NET) { const i = r * (NET + 1) + c, below = i + NET + 1; triangles.push(i, i + 1, below, i + 1, below + 1, below); }
    }
    return { points, shares, triangles };
}
