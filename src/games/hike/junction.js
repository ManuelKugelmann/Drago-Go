// "Wanderkarte": the ground where ways meet, as feet have worn it: a trodden place at every crossing, uneven and never round, and between two ways that part
// sharply the corner that everybody cuts. Only for the eye: the ways and what is asked about them stay as land.js made them. Pure, and without chance: a
// crossing looks the same every time its map is painted, by where it lies.

export const PLACE = { path: 0.07, road: 0.095 }; // units from the middle of a trodden place to its outline, where that comes nearest; on a road, which is wider
const DENT = [0.16, 0.09];       // so much of that its outline goes in and out, twice and three times round
const WIDE = 1.9;                // radians: ways that part wider than this leave no corner to cut
const SHARPEST = Math.PI / 4;    // closer together no two ways leave a crossing (NARROW in land.js)
const REACH = [0.1, 0.19];       // units along both ways a cut corner reaches, between the widest and the sharpest
const UNEVEN = [0.1, 0.24];      // of that one side reaches further and the other less far, at least and at most
const HOLLOW = 0.45;             // 0: the corner is cut straight across .. 1: not at all
const ROUND = 14, BENT = 5;      // points of a place's outline, and of a corner's edge

/** A number from 0 to 1 that belongs to a place. */
const own = ({ x, y }, nth) => { const wild = Math.sin(x * 127.1 + y * 311.7 + nth * 74.7) * 43758.5453; return wild - Math.floor(wild); };

/** The point so far along a way, measured from its end at the crossing `id`. */
export function alongFrom(way, id, far) {
    const points = way.from === id ? way.points : way.points.toReversed();
    let rest = far;
    for (let i = 1; i < points.length; i++) {
        const from = points[i - 1], to = points[i], long = Math.hypot(to.x - from.x, to.y - from.y);
        if (rest <= long) return { x: from.x + (to.x - from.x) * (rest / long), y: from.y + (to.y - from.y) * (rest / long) };
        rest -= long;
    }
    return points.at(-1);
}

function placeOf(node, half) {
    const turns = DENT.map((_, nth) => own(node, nth + 1) * Math.PI * 2);
    return Array.from({ length: ROUND }, (_, i) => {
        const turn = (i / ROUND) * Math.PI * 2, far = half * (1 + DENT[0] * Math.sin(2 * turn + turns[0]) + DENT[1] * Math.sin(3 * turn + turns[1]));
        return { x: node.x + Math.cos(turn) * far, y: node.y + Math.sin(turn) * far };
    });
}

function cornerOf(node, id, one, other, apart, nth) {
    const reach = REACH[0] + (REACH[1] - REACH[0]) * Math.min(1, (WIDE - apart) / (WIDE - SHARPEST));
    const more = (UNEVEN[0] + (UNEVEN[1] - UNEVEN[0]) * own(node, 10 + nth)) * (own(node, 20 + nth) < 0.5 ? -1 : 1);
    const a = alongFrom(one.way, id, reach * (1 + more)), b = alongFrom(other.way, id, reach * (1 - more));
    const pull = { x: node.x + ((a.x + b.x) / 2 - node.x) * (1 - HOLLOW), y: node.y + ((a.y + b.y) / 2 - node.y) * (1 - HOLLOW) };
    const edge = Array.from({ length: BENT + 1 }, (_, i) => { const t = i / BENT, s = 1 - t; return { x: s * s * a.x + 2 * s * t * pull.x + t * t * b.x, y: s * s * a.y + 2 * s * t * pull.y + t * t * b.y }; });
    return { road: Boolean(one.way.road && other.way.road), outline: [node, ...edge] };
}

/**
 * land: of land.js. least: units its outline keeps from its middle at least on a path, if that is more than PLACE (a small map: so it is seen and found by a finger).
 * -> [{ id, place: { road, outline }, corners: [{ road, outline }] }], outlines as closed rows of { x, y }; road: all ways there are roads, drawn in their colour
 */
export function junctionsOf(land, least = 0) {
    return [...land.nodes].map(([id, node]) => {
        const leaves = land.near.get(id).map((edge) => { const out = alongFrom(edge.way, id, REACH[0]); return { way: edge.way, turn: Math.atan2(out.y - node.y, out.x - node.x) }; }).sort((a, b) => a.turn - b.turn);
        const corners = leaves.length < 2 ? [] : leaves.flatMap((one, nth) => {
            const other = leaves[(nth + 1) % leaves.length], apart = (other.turn - one.turn + Math.PI * 2) % (Math.PI * 2) || Math.PI * 2;
            return apart < WIDE ? [cornerOf(node, id, one, other, apart, nth)] : [];
        });
        const kind = leaves.some(({ way }) => way.road) ? 'road' : 'path';
        return { id, place: { road: leaves.every(({ way }) => way.road), outline: placeOf(node, Math.max(PLACE[kind], (least * PLACE[kind]) / PLACE.path) / (1 - DENT[0] - DENT[1])) }, corners };
    });
}
