// A painting of a flat thing (a stone seen from the front and a little from above) laid down as what it shows: its upper side lies level, its
// front stands upright under it. From where the eye rests it looks exactly as the painting does standing upright; when the eye moves, the far
// edge moves behind the near one, and what stands on it stands in the middle of it. Pure: numbers in, triangles out (for stage.mesh).

const ACROSS = 8, ALONG = 10; // pieces of the upper side: the painting is thrown onto it from the eye, which one flat piece cannot show
const EDGE = 0.7; // of the way from the middle to the edge: from there on the upper side falls off to the ground

/**
 * eye: [x, y, z] where the eye rests, higher than the painting is tall; at: [x, z] the middle of the upper side; wide: the painting at the
 * front edge; shape: the painting's width by its height; top: so much of the painting's height, from above, shows the upper side.
 * -> { mesh: { positions, uvs, colors }, at: [x, z], high: how far it stands out of the ground, front: z of its front, across, deep: its upper side }
 */
export function slabMesh({ eye: [ex, ey, ez], at: [x, z], wide, shape, top }) {
    const tall = wide / shape, high = tall * (1 - top); // the painting where the front stands, and the front alone
    const reach = (ey - high) / (ey - high - top * tall); // so many times farther from the eye than the front is the far edge
    const half = (reach - 1) / 2, front = (z + half * ez) / (1 + half), deep = (reach - 1) * (ez - front);
    const nearer = (ez - front) / (ez - z), middle = ex + (x - ex) * nearer; // the painting's middle, in the plane of the front
    // a spot of the painting where it would stand upright, and where the eye's ray through it meets the upper side
    const spot = (u, v) => {
        const there = [middle + (u - 0.5) * wide, high + (top - v) * tall, front];
        if (v >= top) return there;
        const far = (ey - high) / (ey - there[1]);
        return [ex + (there[0] - ex) * far, high, ez + (front - ez) * far];
    };
    const rows = [...Array.from({ length: ALONG + 1 }, (_, i) => (i / ALONG) * top), 1], positions = [], uvs = [], colors = [];
    for (let row = 0; row + 1 < rows.length; row++) {
        for (let column = 0; column < ACROSS; column++) {
            const left = column / ACROSS, right = (column + 1) / ACROSS, above = rows[row], below = rows[row + 1];
            for (const [u, v] of [[left, above], [right, above], [left, below], [right, above], [right, below], [left, below]]) {
                positions.push(...spot(u, v));
                uvs.push(u, v);
                colors.push(1, 1, 1, 1);
            }
        }
    }
    return { mesh: { positions, uvs, colors }, at: [x, z], high, front, across: wide / nearer, deep };
}

const smooth = (from, to, value) => { const t = Math.min(1, Math.max(0, (value - from) / (to - from))); return t * t * (3 - 2 * t); };

/** How high one stands at a place: on a slab its height, beside it the ground, and a short ramp at its edge, so that nothing jumps. slabs: of slabMesh() */
export function standsAt(slabs, x, z) {
    let up = 0;
    for (const { at, across, deep, high } of slabs) up = Math.max(up, high * (1 - smooth(EDGE, 1, Math.hypot((x - at[0]) / (across / 2), (z - at[1]) / (deep / 2)))));
    return up;
}
