// A painted place as a body of its own: how far away everything in a painting is (public/art/deep/<place>.json, written by
// scripts/cut-places.py) becomes a net in the world, and the painting lies on it. Seen from where the eye rests it is the painting as it was painted; when the
// eye moves, near things pass far ones. The painted floor lies exactly in the plane y = 0. Pure.

const FAR = 70; // where the sky hangs, world units from the eye

/** The numbers of a layer, as the file has them (base64, a byte each). */
export const unpackLayer = (text) => Uint8Array.from(atob(text), (letter) => letter.charCodeAt(0));

/**
 * How large the painting hangs in the plane z = 0: its horizon at the height of the eye, high enough to reach up to `top`, its floor
 * drawn longer where it would not reach down to `bottom`. reach: where the window sees farther down than that, its lower edge: only the ground in
 * front is drawn out to there. -> { wide, high, low: how much longer, ends: where its lower edge is seen then, 1 or more shares of its height }
 */
export function hangRelief({ horizon }, { eye, top, bottom, aspect, least = 0, reach = bottom }) {
    const high = Math.max((top - eye[1]) / horizon, least), low = Math.max(1, (eye[1] - bottom) / ((1 - horizon) * high));
    return { high, wide: high * aspect, low, ends: Math.max(1, horizon + (eye[1] - reach) / (high * low)) };
}

const FRONT = 0.6; // from here down, share of the painting's height, its ground is drawn out: little at first, most at the lower edge
/** Where a row of the painting is seen, v and the answer as shares of its height. ends: of hangRelief. */
export const seenRow = (v, ends = 1) => (v > FRONT ? v + (ends - 1) * ((v - FRONT) / (1 - FRONT)) ** 2 : v);

// 0 .. count and past it: back and forth, as in a mirror
const mirrored = (i, count) => { const j = ((i % (2 * count)) + 2 * count) % (2 * count); return j > count ? 2 * count - j : j; };

const CORNERS = [[0, 0], [0, 1], [1, 0], [1, 0], [0, 1], [1, 1]]; // of a piece of the net, two triangles: columns and rows from its upper left knot

/**
 * One layer as triangles. relief: { horizon, slope, columns, rows }; near: the layer's numbers, 0 (far) .. 255 (near), a row after the other,
 * (columns + 1) x (rows + 1) of them; hung: of hangRelief; eye: [x, y, z] where it rests. holes: a layer that is only somewhere;
 * places without anything near are left out; sides: so much of the width goes on past the edges, as its own mirror image: past both, or [left, right];
 * from, to: where a piece hangs that carries the painting on, as shares of its width (0 .. 1: all of it); columns, near are the piece's own then. A layer with holes has soft edges and is painted without looking at the depth, so its farthest
 * pieces come first. -> { positions, uvs }, rows of numbers (Float32Array): this runs while a place opens, so every knot is worked out once
 */
/**
 * What is painted at the two side edges of a painting, row by row: near: the numbers of its far layer. -> [{ y: how high it is seen in
 * the plane z = 0 from where the eye rests, shift: how far it moves there when the eye goes one unit to the side }]. What is far
 * goes along with the eye, what is nearer than that plane (a trunk at the edge, the floor in front) goes against it.
 */
export function edgeShifts({ horizon, slope, columns, rows }, near, { high, low, ends }, eye) {
    const perUnit = (high * low) / (slope * eye[1] * eye[2]), edges = [];
    for (let r = 0; r <= rows; r++) for (const column of [0, columns]) {
        const painted = r / rows, v = seenRow(painted, ends), distance = Math.min(FAR, 1 / Math.max(1e-4, (near[r * (columns + 1) + column] / 255 + slope * (v - painted)) * perUnit));
        edges.push({ y: eye[1] + (horizon - v) * high * (v > horizon ? low : 1), shift: Math.abs(1 - eye[2] / distance) });
    }
    return edges;
}

/**
 * Spots of a painting in the world, hung as reliefMesh hangs it. u, v: shares of its width and height. layers: the numbers of its layers.
 * -> { pointAt(u, v, away): the point that is seen there, so far from the eye along its way; depth(u, v): how far what is painted there is }
 */
export function reliefSpots({ horizon, slope, columns, rows }, layers, { wide, high, low, ends }, eye) {
    const perUnit = (high * low) / (slope * eye[1] * eye[2]), knot = (share, count) => Math.round(Math.max(0, Math.min(1, share)) * count);
    return {
        pointAt(u, painted, away) {
            const share = away / eye[2], v = seenRow(painted, ends);
            return [eye[0] + ((u - 0.5) * wide - eye[0]) * share, eye[1] + (horizon - v) * high * (v > horizon ? low : 1) * share, eye[2] - away];
        },
        depth: (u, v) => Math.min(FAR, ...layers.map((near) => 1 / Math.max(1e-4, (near[knot(v, rows) * (columns + 1) + knot(u, columns)] / 255 + slope * (seenRow(v, ends) - v)) * perUnit))),
    };
}

export function reliefMesh({ horizon, slope, columns, rows }, near, { wide, high, low, ends }, eye, { holes = false, sides = 0, from = 0, to = 1 } = {}) {
    const [left, right] = [sides].flat().concat(sides).map((share) => Math.ceil(columns * share)), across = columns + left + right + 1;
    // On the floor nearness grows evenly with the row; that gives the distance for every number.
    const perUnit = (high * low) / (slope * eye[1] * eye[2]);
    // the knots: where each is in the world, where in the picture, and whether anything is near there
    const at = new Float64Array(across * (rows + 1) * 3), spot = new Float64Array(across * (rows + 1) * 2), filled = new Uint8Array(across * (rows + 1));
    for (let r = 0; r <= rows; r++) for (let c = -left; c <= columns + right; c++) {
        const knot = r * across + c + left, painted = r / rows, v = seenRow(painted, ends), column = mirrored(c, columns);
        // ground that is drawn out towards the child is so much nearer: it stays in its plane
        const number = near[r * (columns + 1) + column], n = number / 255 + slope * (v - painted);
        const distance = Math.min(FAR, 1 / Math.max(1e-4, n * perUnit)), share = distance / eye[2];
        at[knot * 3] = eye[0] + (((from + (c / columns) * (to - from) - 0.5) * wide) - eye[0]) * share;
        at[knot * 3 + 1] = eye[1] + (horizon - v) * high * (v > horizon ? low : 1) * share;
        at[knot * 3 + 2] = eye[2] - distance;
        spot[knot * 2] = column / columns;
        spot[knot * 2 + 1] = painted;
        filled[knot] = number ? 1 : 0;
    }
    // the pieces, each by its upper left knot; z of a piece: that of its nearest corner (where a thing ends, the others have no distance)
    const pieces = [], depth = new Float64Array(across * rows);
    for (let r = 0; r < rows; r++) for (let c = 0; c < across - 1; c++) {
        const knot = r * across + c, under = knot + across;
        if (holes && !filled[knot] && !filled[knot + 1] && !filled[under] && !filled[under + 1]) continue;
        depth[knot] = Math.max(at[knot * 3 + 2], at[knot * 3 + 5], at[under * 3 + 2], at[under * 3 + 5]);
        pieces.push(knot);
    }
    if (holes) pieces.sort((a, b) => depth[a] - depth[b] || a - b);
    const positions = new Float32Array(pieces.length * 18), uvs = new Float32Array(pieces.length * 12);
    let p = 0, u = 0;
    for (const piece of pieces) for (const [right, down] of CORNERS) {
        const knot = piece + down * across + right;
        positions[p++] = at[knot * 3]; positions[p++] = at[knot * 3 + 1]; positions[p++] = at[knot * 3 + 2];
        uvs[u++] = spot[knot * 2]; uvs[u++] = spot[knot * 2 + 1];
    }
    return { positions, uvs };
}
