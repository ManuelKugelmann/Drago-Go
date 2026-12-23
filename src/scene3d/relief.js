// A painted place as a body of its own: how far away everything in a painting is (public/art/deep/<place>.json, written by
// scripts/cut-places.py) becomes a net in the world, and the painting lies on it. Seen from where the eye rests it is the painting as it was painted; when the
// eye moves, near things pass far ones. The painted floor lies exactly in the plane y = 0. Pure.

const FAR = 70; // where the sky hangs, world units from the eye

/** The numbers of a layer, as the file has them (base64, a byte each). */
export const unpackLayer = (text) => Uint8Array.from(atob(text), (letter) => letter.charCodeAt(0));

/**
 * How large the painting hangs in the plane z = 0: its horizon at the height of the eye, high enough to reach up to `top`, its floor
 * drawn longer where it would not reach down to `bottom`. -> { wide, high, low: how much longer }
 */
export function hangRelief({ horizon }, { eye, top, bottom, aspect, least = 0 }) {
    const high = Math.max((top - eye[1]) / horizon, least);
    return { high, wide: high * aspect, low: Math.max(1, (eye[1] - bottom) / ((1 - horizon) * high)) };
}

// 0 .. count and past it: back and forth, as in a mirror
const mirrored = (i, count) => { const j = ((i % (2 * count)) + 2 * count) % (2 * count); return j > count ? 2 * count - j : j; };

/** z of a piece: that of its nearest corner; where a thing ends, the others have no distance. */
const depthOf = (corners) => Math.max(...corners.map(({ at }) => at[2]));

/**
 * One layer as triangles. relief: { horizon, slope, columns, rows }; near: the layer's numbers, 0 (far) .. 255 (near), a row after the other,
 * (columns + 1) x (rows + 1) of them; hung: of hangRelief; eye: [x, y, z] where it rests. holes: a layer that is only somewhere;
 * places without anything near are left out; sides, below: so much of the width and of the
 * height goes on past the edges, as its own mirror image. A layer with holes has soft edges and is painted without looking at the depth, so its farthest
 * pieces come first. -> { positions, uvs }
 */
export function reliefMesh({ horizon, slope, columns, rows }, near, { wide, high, low }, eye, { holes = false, sides = 0, below = 0 } = {}) {
    const extra = Math.ceil(columns * sides), under = Math.ceil(rows * below), pieces = [], positions = [], uvs = [];
    const nearAt = (c, r) => near[mirrored(r, rows) * (columns + 1) + mirrored(c, columns)] / 255;
    // On the floor nearness grows evenly with the row; that gives the distance for every number.
    const perUnit = (high * low) / (slope * eye[1] * eye[2]);
    function point(c, r) {
        const v = r / rows, floor = slope * (v - horizon);
        // below its lower edge the painting's floor goes on as it would have been painted
        const n = r > rows ? floor : nearAt(c, r), distance = Math.min(FAR, 1 / Math.max(1e-4, n * perUnit)), share = distance / eye[2];
        return [eye[0] + (((c / columns - 0.5) * wide) - eye[0]) * share, eye[1] + (horizon - v) * high * (v > horizon ? low : 1) * share, eye[2] - distance];
    }
    const uv = (c, r) => [mirrored(c, columns) / columns, mirrored(r, rows) / rows];
    for (let r = 0; r < rows + (holes ? 0 : under); r++) for (let c = -extra; c < columns + extra; c++) {
        const corners = [[c, r], [c, r + 1], [c + 1, r], [c + 1, r], [c, r + 1], [c + 1, r + 1]];
        if (holes && corners.every(([x, y]) => !nearAt(x, y))) continue;
        pieces.push(corners.map(([x, y]) => ({ at: point(x, y), uv: uv(x, y) })));
    }
    if (holes) pieces.sort((a, b) => depthOf(a) - depthOf(b));
    for (const { at, uv: spot } of pieces.flat()) { positions.push(...at); uvs.push(...spot); }
    return { positions, uvs };
}
