// A sheaf of straw in its cell: it hangs over the one below with uneven ends, a cord holds it; between two sheaves the edge goes in further. Pure; layers as draw.js takes them.
const ENDS = 8, HANGS = [0.05, 0.2], IN = 0.06, BETWEEN = 0.1; // stalks at the lower edge that stand out, so far under the cell; so far the edge goes back up between two of them, and between two sheaves
const CAST = 0.09, OUT = 0.05; // so far down its shade falls on the one below; so far it stands out where nothing is beside it
const CORD = { at: 0.34, wide: 0.05, sags: 0.05 };
const between = ([least, most], share) => least + (most - least) * share;

/** any(n) as for a stone; beside: { sameLeft, sameRight, below }. */
export function straw(any, beside) {
    const left = beside.sameLeft ? 0 : -OUT, right = beside.sameRight ? 1 : 1 + OUT, wide = right - left, lower = [];
    for (let n = 0; n < ENDS; n++) {
        const end = 1 + between(HANGS, any(n)) - 0.05 * Math.abs(n - (ENDS - 1) / 2) / ENDS, from = left + wide * n / ENDS, step = wide / ENDS;
        lower.push([from, n ? 1 - IN * any(10 + n) : 1 - BETWEEN], [from + step * 0.12, end - 0.02], [from + step * (0.35 + 0.3 * any(20 + n)), end], [from + step * 0.9, end - 0.03]);
    }
    lower.push([right, 1 - BETWEEN]);
    const body = [[left, 0], [0.5, -0.015], [right, 0], ...lower.reverse()], cord = (v) => [[left, v], [0.5, v + CORD.sags], [right, v]];
    const stalk = (n, v, long, half) => { const u = left + wide * (0.06 + 0.88 * any(30 + n)); return [[u - half, v], [u + half, v], [u + half * 0.6, v + long], [u - half * 0.6, v + long]]; };
    return [{
        joint: beside.below ? [body.map(([u, v]) => [u + CAST * 0.3, v > 0.5 ? v + CAST : v])] : [],
        body: [body],
        shade: [[...cord(CORD.at + CORD.wide), ...cord(CORD.at + CORD.wide + 0.05).reverse()], ...[0, 1, 2, 3].map((n) => stalk(n, 0.5 + 0.2 * any(40 + n), 0.42, 0.012)), [[left, 0.3], [left + 0.03, 0.3], [left + 0.02, 1 - BETWEEN], [left, 1 - BETWEEN]]],
        light: [4, 5, 6].map((n) => stalk(n, 0.02 + 0.5 * any(40 + n), 0.4, 0.014)),
        marks: [[...cord(CORD.at), ...cord(CORD.at + CORD.wide).reverse()]],
        tone: any(50),
    }];
}
