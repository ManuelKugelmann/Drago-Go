// A roof of straw, laid in one piece: every row of cells is a course that hangs over the one below, with an uneven edge that runs on over the cells. Its first course is
// the ridge, held by hazel rods; at the sides and at the eaves the straw is cut thick. Pure; layers as draw.js takes them. In shares of the cell.
import { chance } from '../ground.js';

const ENDS = 7, HANGS = [0.03, 0.19], IN = 0.1; // stalks at the lower edge that stand out, so far under the cell; so far the edge goes back up between two of them
const OUT = [0.05, 0.17], CAST = 0.1, CUT = 0.07; // so far a course stands out at the roof's side, above and below; so far down its shade falls; how thick the cut edge at the eaves is
const RODS = { from: 0.1, to: 0.36, wide: 0.026, crosses: 2 }; // on the ridge
const between = ([least, most], share) => least + (most - least) * share;
const rod = ([x1, y1], [x2, y2], wide = RODS.wide) => { const far = Math.hypot(x2 - x1, y2 - y1), dx = -(y2 - y1) / far * wide / 2, dy = (x2 - x1) / far * wide / 2; return [[x1 + dx, y1 + dy], [x2 + dx, y2 + dy], [x2 - dx, y2 - dy], [x1 - dx, y1 - dy]]; };

/** any(n) as for a stone; beside: { sameLeft, sameRight, sameAbove, sameBelow, below }; seed: of the land; x, y: the cell. */
export function straw(any, { sameLeft, sameRight, sameAbove, sameBelow, below }, seed, x, y) {
    const seam = (at) => 1 - IN * chance(seed, 481, at, y), top = [sameLeft ? 0 : -OUT[0], sameRight ? 1 : 1 + OUT[0]], foot = [sameLeft ? 0 : -OUT[1], sameRight ? 1 : 1 + OUT[1]], wide = foot[1] - foot[0], lower = [[foot[0], seam(x)]];
    const at = (n) => foot[0] + wide * (n + (n && n < ENDS ? 0.7 * (any(50 + n) - 0.5) : 0)) / ENDS; // no two bundles are equally broad
    for (let n = 0; n < ENDS; n++) {
        const from = at(n), step = at(n + 1) - from, end = 1 + between(HANGS, any(n)), cut = 0.05 * (any(20 + n) - 0.5);
        if (n) lower.push([from, end - 0.03 - IN * any(10 + n)]);
        lower.push([from + step * 0.12, end - 0.02 + cut], [from + step * 0.5, end], [from + step * 0.88, end - 0.02 - cut]);
    }
    lower.push([foot[1], seam(x + 1)]);
    const ridge = sameAbove ? 0 : -0.06, upper = [[top[0], ridge], [0.5, ridge], [top[1], ridge]], body = [...upper, ...[...lower].reverse()];
    const stalk = (n, v, long, half) => { const u = 0.04 + 0.92 * any(30 + n), lean = 0.03 * (any(60 + n) - 0.5); return [[u - half, v], [u + half, v], [u + lean + half * 0.6, v + long], [u + lean - half * 0.6, v + long]]; };
    const [from, to] = [RODS.from, RODS.to], left = sameLeft ? 0 : -0.02, right = sameRight ? 1 : 1.02, rods = [rod([left, from], [right, from]), rod([left, to], [right, to])];
    for (let n = 0; n < RODS.crosses; n++) { const a = n / RODS.crosses, b = (n + 1) / RODS.crosses; rods.push(rod([a, from], [b, to]), rod([a, to], [b, from])); }
    return [{
        joint: below ? [[[foot[0] + 0.03, 0.5], [foot[1], 0.5], ...[...lower].reverse().map(([u, v]) => [Math.min(u + CAST * 0.3, foot[1]), v + CAST])]] : [],
        body: [body],
        edge: [...(sameAbove ? [] : [upper]), lower, ...(sameLeft ? [] : [[upper[0], lower[0]]]), ...(sameRight ? [] : [[upper[2], lower[lower.length - 1]]])],
        shade: [...[0, 1, 2, 3, 4].map((n) => stalk(n, 0.45 + 0.25 * any(40 + n), 0.42, 0.012)), ...(sameBelow ? [] : [[...lower.map(([u, v]) => [u, v - CUT]), ...[...lower].reverse()]]), ...(sameRight ? [] : [[[top[1] - 0.05, 0], [top[1], 0], [foot[1], 1], [foot[1] - 0.07, 1]]])],
        light: [5, 6, 7, 8].map((n) => stalk(n, 0.02 + 0.5 * any(40 + n), 0.4, 0.014)),
        marks: sameAbove ? [] : rods,
        tone: any(70),
    }];
}
