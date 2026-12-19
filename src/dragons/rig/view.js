// Where a dragon sits on a canvas: a view is { x, gy, s, K, quality } – screen x of the dragon's spot,
// screen y of the floor, scale, how much depth lifts a point, and the detail level (2 full, 1 plain, 0 coarse).
import { DEPTH } from './dragon.js';

export const DEPTH_LIFT = 0.3;

// The screen box of a posed dragon at scale 1 around its own spot: { left, right, top, bottom }.
function box(d) {
    const P = d.P, fr = d.fr, bd = d.z * DEPTH;
    let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
    const take = (p, r) => {
        const x = p.x, y = -(p.h + (p.d - bd) * DEPTH_LIFT);
        left = Math.min(left, x - r); right = Math.max(right, x + r); top = Math.min(top, y - r); bottom = Math.max(bottom, y + r);
    };
    fr.body.forEach((p) => take(p, P.chestR * 1.3));
    d.tail.forEach((p) => take(p, P.tailR * 1.6));
    take(d.head, P.headR * 1.3 + P.snout + P.horn * 1.2);
    fr.legs.forEach((leg) => take(leg.toe, P.legR * 1.5));
    fr.wings.forEach((wing) => [wing.E, wing.T, wing.F].forEach((p) => take(p, 1)));
    return { left, right, top, bottom };
}

// A view that centres the posed dragon in a box of width x height px and lets it fill `fill` (0..1) of it.
export function fitView(d, width, height, fill, quality) {
    const { left, right, top, bottom } = box(d);
    const s = Math.min((width * fill) / (right - left), (height * fill) / (bottom - top));
    return { x: width / 2 - ((left + right) / 2) * s, gy: height / 2 - ((top + bottom) / 2) * s, s, K: DEPTH_LIFT, quality };
}
