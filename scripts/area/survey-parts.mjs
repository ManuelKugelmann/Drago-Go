// The roof of a surveyed building as the game draws it: parted where one roof ends above or below the next, each part with the height of its walls. Pure.
import { signedArea } from '../../src/map/three/rings.js';
import { rimOf } from '../../src/map/three/survey.js';

/** A corner this close to an edge of another plane lies on it, in steps to the side and in height. */
const ON = { beside: 0.8, high: 1 };
/** A roof that is not higher than this, in steps of height, is flat. */
const FLAT = 1;
/** What its planes cover may differ from what lies inside its outline by this share. */
const OFF = 0.03;

/** A ring that comes back to one of its corners on the way: the larger of its two loops, again and again, without corners that repeat the one before. */
function withoutSpikes(ring, flat) {
    for (let i = 0; i < ring.length; i++) {
        const k = ring.indexOf(ring[i], i + 1);
        if (k < 0) continue;
        const [one, two] = [ring.slice(i, k), [...ring.slice(0, i), ...ring.slice(k)]];
        return withoutSpikes(Math.abs(flat(one)) > Math.abs(flat(two)) ? one : two, flat);
    }
    return ring;
}

/** The corners of all planes that lie on an edge are put into it: then two planes that touch have the same edges. */
function shareEdges(rings, points) {
    return rings.map((ring) => ring.flatMap((a, i) => {
        const b = ring[(i + 1) % ring.length], [p, q] = [points[a], points[b]], [dx, dy, dz] = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], long2 = dx * dx + dy * dy;
        if (!long2) return [a];
        const between = [];
        points.forEach((o, n) => {
            const along = ((o[0] - p[0]) * dx + (o[1] - p[1]) * dy) / long2;
            if (n === a || n === b || along <= 0.001 || along >= 0.999 || ring.includes(n)) return;
            if (Math.abs((o[0] - p[0]) * dy - (o[1] - p[1]) * dx) / Math.sqrt(long2) <= ON.beside && Math.abs(p[2] + dz * along - o[2]) <= ON.high) between.push([along, n]);
        });
        return [a, ...between.sort((one, two) => one[0] - two[0]).map(([, n]) => n)];
    }));
}

/**
 * planes: [[ring, …holes]] of one building, a ring is a list of corners [x, y, z] in whole steps, y to the north, z from the ground up, not closed.
 * step: how many metres such a step is to the side. -> { parts: [{ area: square metres, wall, rings: its outlines [[x, y]], points: [[x, y, z above the wall]], planes }], the last two only where it slopes, the largest first, lost: how many parts cannot be drawn }
 */
export function partsOf(planes, step) {
    const points = [], flat = (ring) => signedArea(ring.map((n) => points[n]));
    // corners a step apart are one
    const numberOf = (p) => { const known = points.findIndex((o) => p.every((value, k) => Math.abs(value - o[k]) <= 1)); return known < 0 ? points.push(p) - 1 : known; };
    const numbered = planes.map((rings) => rings.map((ring) => withoutSpikes(ring.map(numberOf), flat)).filter((ring) => ring.length > 2));
    const all = numbered.filter(([outer]) => outer && Math.abs(flat(outer)) >= 1)
        .map(([outer, ...holes]) => [flat(outer) > 0 ? outer : outer.toReversed(), ...holes.filter((hole) => Math.abs(flat(hole)) >= 1).map((hole) => (flat(hole) < 0 ? hole : hole.toReversed()))]).map((rings) => shareEdges(rings, points));
    // planes with an edge in common belong together
    const owner = new Map(), group = all.map((_, i) => i), rootOf = (i) => (group[i] === i ? i : (group[i] = rootOf(group[i])));
    all.forEach((rings, i) => rings.forEach((ring) => ring.forEach((a, k) => owner.set(`${a} ${ring[(k + 1) % ring.length]}`, i))));
    for (const [edge, i] of owner) { const other = owner.get(edge.split(' ').reverse().join(' ')); if (other !== undefined) group[rootOf(i)] = rootOf(other); }
    const groups = new Map();
    all.forEach((rings, i) => { const root = rootOf(i); if (!groups.has(root)) groups.set(root, []); groups.get(root).push(rings); });
    const parts = [];
    let lost = 0;
    for (const own of groups.values()) {
        const used = [...new Set(own.flat(2))], wall = Math.min(...used.map((n) => points[n][2])), rise = Math.max(...used.map((n) => points[n][2])) - wall, rim = rimOf(points, own);
        const covered = own.flat().reduce((sum, ring) => sum + flat(ring), 0), inside = rim?.reduce((sum, ring) => sum + flat(ring), 0) ?? 0;
        if (!rim || Math.abs(covered - inside) > OFF * covered) { lost += 1; continue; }
        const area = covered * step * step, rings = rim.filter((ring) => Math.abs(flat(ring)) >= 1).map((ring) => ring.map((n) => points[n].slice(0, 2)));
        if (rise <= FLAT) { parts.push({ area, wall: wall + (rise > 0 ? 1 : 0), rings }); continue; }
        const here = new Map(used.map((n, i) => [n, i]));
        parts.push({ area, wall, rings, points: used.map((n) => [points[n][0], points[n][1], points[n][2] - wall]), planes: own.map((rings) => rings.map((ring) => ring.map((n) => here.get(n)))) });
    }
    return { parts: parts.sort((a, b) => b.area - a.area), lost };
}
