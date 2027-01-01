// Roofs as the land survey has measured them: corners and the planes between them, in the map that comes with the game (tiles/house-rows.js). Pure.
import earcut from 'earcut';
import { signedArea } from './rings.js';

/** A wall rising less than this above the eaves has no gable; corners along a wall turn by less than this (sine). */
const LOW_M = 0.02, STRAIGHT = 0.05;
/** A plane as level as this and as large is a deck; a small one is tiled like all around it. */
const DECK = { level: 0.995, area: 60 };
/** A roof is drawn as high as it is up to here, and what is above that is pressed down like tall houses (scale.js): a tower must not hide the town. */
const HIGH = { from: 6, share: 0.3 };
/** Metres. */
const TIP = { level: 0.3, wide: 2.5 };
/** An inner outline smaller than this, in square metres, is no courtyard but a step in the roof. */
const YARD_M2 = 1;
/** What counts as the ridge, as a share of the whole height. */
const TOP = 0.85;

const TURN = 65_536;

/**
 * The outlines of a roof: the edges that only one of its planes has. planes: [[ring, …holes]], a ring is a list of numbers of corners, against the clock from above, holes with it.
 * -> rings of such numbers, the outer one first, or null where they do not close
 */
export function rimOf(points, planes) {
    const edges = new Set(), next = new Map();
    for (const rings of planes) for (const ring of rings) ring.forEach((a, i) => edges.add(a * TURN + ring[(i + 1) % ring.length]));
    for (const edge of edges) {
        const a = Math.floor(edge / TURN), b = edge % TURN;
        if (edges.has(b * TURN + a)) continue;
        if (next.has(a)) return null; // two outlines touch in one corner
        next.set(a, b);
    }
    const rings = [];
    while (next.size) {
        const [start] = next.keys(), ring = [];
        for (let at = start; next.has(at);) { const to = next.get(at); next.delete(at); ring.push(at); at = to; if (at === start) break; }
        if (ring.length < 3 || next.has(ring.at(-1))) return null;
        rings.push(ring);
    }
    const areas = new Map(rings.map((ring) => [ring, signedArea(ring.map((i) => points[i]))]));
    return rings.length && Math.max(...areas.values()) > 0 ? rings.sort((a, b) => areas.get(b) - areas.get(a)) : null;
}

/** Is a plane so level and so large? Twice its area as seen from three sides tells how it leans. */
function isDeck(ring) {
    const seen = [[1, 2], [2, 0], [0, 1]].map(([i, k]) => signedArea(ring.map((p) => [p[i], p[k]])));
    return Math.abs(seen[2]) >= DECK.area && Math.abs(seen[2]) > DECK.level * Math.hypot(...seen);
}

/** How high a roof is drawn that is so high. */
export const risen = (metres) => Math.min(metres, HIGH.from + (metres - HIGH.from) * HIGH.share);

/** The part of an outline between two corners of the house, as [x, y, z]: -> lists of corners along one straight wall each, first and last are those of the next one, too */
function wallsOf(ring) {
    const turns = (i) => {
        const [a, b, c] = [ring.at(i - 1), ring[i], ring[(i + 1) % ring.length]], [ux, uy, vx, vy] = [b[0] - a[0], b[1] - a[1], c[0] - b[0], c[1] - b[1]];
        return Math.abs(ux * vy - uy * vx) > STRAIGHT * Math.hypot(ux, uy) * Math.hypot(vx, vy) || ux * vx + uy * vy < 0;
    };
    const corners = ring.map((_, i) => i).filter(turns);
    return corners.map((from, n) => {
        const to = corners[(n + 1) % corners.length], wall = [];
        for (let i = from; ; i = (i + 1) % ring.length) { wall.push(ring[i]); if (i === to && wall.length > 1) return wall; }
    });
}

/** Where a gable is highest, the middle of what is level there; null when that is wide: then it is no gable but a wall. */
function tipOf(wall) {
    const top = Math.max(...wall.map((p) => p[2])), high = wall.filter((p) => p[2] > top - TIP.level), [a, b] = [high[0], high.at(-1)];
    return Math.hypot(b[0] - a[0], b[1] - a[1]) > TIP.wide ? null : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, top];
}

/** What of a wall stands above the eaves, as triangles. */
function gables(wall) {
    const [first] = wall, last = wall.at(-1), long = Math.hypot(last[0] - first[0], last[1] - first[1]);
    if (!(long > 0) || !wall.some((p) => p[2] > LOW_M)) return [];
    const shape = [...wall];
    if (last[2] > LOW_M) shape.push([last[0], last[1], 0]);
    if (first[2] > LOW_M) shape.unshift([first[0], first[1], 0]);
    const flat = shape.flatMap(([x, y, z]) => [((x - first[0]) * (last[0] - first[0]) + (y - first[1]) * (last[1] - first[1])) / long, z]), cut = earcut(flat), tip = tipOf(wall);
    return Array.from({ length: cut.length / 3 }, (_, i) => ({ kind: 'gable', points: [0, 1, 2].map((k) => shape[cut[i * 3 + k]]), tip }));
}

/** roof: { points: [[x, y, z above the eaves]], planes: as for rimOf() }. -> { rings: the outlines of the house under it [[x, y]], rise: how high it is drawn }; null where it cannot be drawn */
export function underRoof({ points, planes }) {
    const rim = rimOf(points, planes), high = points.reduce((most, p) => Math.max(most, p[2]), 0);
    return rim && high > 0 ? { rings: rim.map((ring) => ring.map((i) => [points[i][0], points[i][1]])).filter((ring) => Math.abs(signedArea(ring)) >= YARD_M2), rise: risen(high) } : null;
}

/**
 * roof: as for underRoof(), one that can be drawn.
 * -> { rise, width, triangles } as roofMesh() in skeletonRoof.js gives them, with the gables up to its edges, each with its tip
 */
export function surveyRoof({ points, planes }) {
    const rim = rimOf(points, planes), high = points.reduce((most, p) => Math.max(most, p[2]), 0), rise = risen(high);
    const at = points.map(([x, y, z]) => [x, y, (z * rise) / high]), triangles = [];
    for (const rings of planes) {
        const all = rings.flat(), holes = rings.slice(1).map((_, i) => rings.slice(0, i + 1).reduce((sum, ring) => sum + ring.length, 0)), cut = earcut(all.flatMap((i) => [at[i][0], at[i][1]]), holes);
        const kind = isDeck(rings[0].map((n) => at[n])) ? 'deck' : 'slope';
        for (let i = 0; i < cut.length; i += 3) triangles.push({ kind, points: [0, 1, 2].map((k) => at[all[cut[i + k]]]) });
    }
    for (const ring of rim) for (const wall of wallsOf(ring.map((i) => at[i]))) triangles.push(...gables(wall));
    return { rise, width: 0, triangles };
}

/** The ridge of such a roof, for the plain house it is far away: { along: its direction, long: metres }, long 0 for a tip; null for a roof with one side only. */
export function ridgeOf({ points, planes }) {
    const top = points.reduce((most, p) => Math.max(most, p[2]), 0) * TOP, sides = new Map();
    let best = null, tip = 0;
    for (const [ring] of planes) ring.forEach((a, i) => {
        const b = ring[(i + 1) % ring.length], name = Math.min(a, b) * TURN + Math.max(a, b);
        sides.set(name, (sides.get(name) ?? 0) + 1);
        if (points[a][2] >= top) tip += 1;
        if (sides.get(name) < 2 || points[a][2] < top || points[b][2] < top) return;
        const [dx, dy] = [points[b][0] - points[a][0], points[b][1] - points[a][1]], long = Math.hypot(dx, dy);
        if (long > (best?.long ?? 0)) best = { along: [dx / long, dy / long], long };
    });
    return best ?? (tip > 2 && planes.length > 2 ? { along: null, long: 0 } : null);
}
