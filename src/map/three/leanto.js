// The roof of a low part of a church that leans on a higher one – an aisle, a porch, a sacristy: a single slope, down from the wall it leans on. Pure.
import earcut from 'earcut';
import { cleanRing } from '../skeletonRoof.js';

/** So far from the wall of the other a side still lies on it; the other is so much higher. */
const TOUCH_M = 0.5, HIGHER_M = 1.5;
/** It leans with at least this share of its length. It is no deeper than long, a large one clearly less: else it is a wing with a roof of its own. A shorter wall holds no roof. */
const SHARE = 0.7, SHORT_M = 2, PORCH_M = 7, SLIM = 0.75;
/** How steep, and how much of its height at most is roof. */
const PITCH = Math.tan((30 * Math.PI) / 180), MOST = 0.4;

/** How far a point is along a wall that begins at `at` and goes to `way`, and how far to its left. */
const seenFrom = ([x, y], [px, py], [dx, dy]) => [(px - x) * dx + (py - y) * dy, (py - y) * dx - (px - x) * dy];

/**
 * The wall a part leans on, or null. part, others: houses { rings, height, base } (houses.js).
 * -> { on: the other house, at: [x, y] on that wall, out: the direction away from it, deep: metres from there to its far side }
 */
export function leanOn(part, others) {
    if (part.rings.length > 1) return null;
    const ring = cleanRing(part.rings[0]);
    let best = null, most = SHORT_M;
    for (const other of others) {
        if (other === part || other.base > part.base || other.height < part.height + HIGHER_M) continue;
        const wall = cleanRing(other.rings[0]);
        wall.forEach((at, i) => {
            const to = wall[(i + 1) % wall.length], long = Math.hypot(to[0] - at[0], to[1] - at[1]);
            if (long < SHORT_M) return;
            const way = [(to[0] - at[0]) / long, (to[1] - at[1]) / long], seen = ring.map((p) => seenFrom(at, p, way));
            let shared = 0;
            seen.forEach(([s, off], k) => {
                const [t, far] = seen[(k + 1) % seen.length];
                if (Math.abs(off) <= TOUCH_M && Math.abs(far) <= TOUCH_M) shared += Math.max(0, Math.min(long, Math.max(s, t)) - Math.max(0, Math.min(s, t)));
            });
            if (shared <= most) return;
            const along = seen.map(([s]) => s), away = seen.map(([, off]) => off), side = Math.max(...away) > -Math.min(...away) ? 1 : -1;
            const length = Math.max(...along) - Math.min(...along), deep = Math.max(...away.map((off) => off * side));
            // all of it lies on one side of the wall
            if (away.some((off) => off * side < -TOUCH_M) || shared < SHARE * length || deep > length * (deep > PORCH_M ? SLIM : 1)) return;
            most = shared;
            best = { on: other, at, out: [-way[1] * side, way[0] * side], deep };
        });
    }
    return best;
}

/**
 * outline: tidy corners [[x, y], …]; lean: of leanOn(); high: metres from its foot to the upper edge of its roof.
 * -> { rise, width, triangles } like roofMesh() in skeletonRoof.js, or null where nothing is left to slope
 */
export function leanRoof(outline, { at, out, deep }, high) {
    const rise = Math.min(PITCH * deep, MOST * high);
    if (!(rise > 0.3)) return null;
    const points = outline.map(([x, y]) => [x, y, rise * (1 - Math.min(1, Math.max(0, ((x - at[0]) * out[0] + (y - at[1]) * out[1]) / deep)))]);
    const cut = earcut(outline.flat()), triangles = [];
    for (let i = 0; i < cut.length; i += 3) triangles.push({ kind: 'slope', points: [points[cut[i]], points[cut[i + 1]], points[cut[i + 2]]] });
    // the walls go on up to the slope
    points.forEach((a, i) => {
        const b = points[(i + 1) % points.length], [low, foot] = [[a[0], a[1], 0], [b[0], b[1], 0]];
        if (b[2] > 0.01) triangles.push({ kind: 'gable', points: [low, foot, b] });
        if (a[2] > 0.01) triangles.push({ kind: 'gable', points: [low, b, a] });
    });
    return { rise, width: deep * 2, triangles };
}
