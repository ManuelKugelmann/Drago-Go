// Ground with a shape of its own for the scenes in depth: a hill and soft lines over it. Everything has its place in
// one world and is seen by one camera (windowCamera in maths.js). Pure: numbers in, triangles out ({ positions, uvs, colors } for stage.mesh;
// colors are multiplied with the picture, the see-through ones already with their own alpha).

/** A slope that rises away from the child, rounds off and falls again behind its crest. slope: rise per unit; crest: z of the highest line; round: how long it takes to round off. -> height(x, z) */
export function hill({ slope, crest, round }) {
    const straight = -crest - round; // so far from z = 0 it rises evenly
    return (x, z) => {
        const way = -z, past = Math.max(0, way - straight);
        const waves = 0.1 * Math.sin(x * 0.55 + 0.6) + 0.07 * Math.sin(x * 0.9 - z * 0.7);
        return slope * (way < 0 ? way * 0.7 : way - (past * past) / (2 * round)) + waves;
    };
}

const unit = (v) => { const long = Math.hypot(...v); return v.map((one) => one / long); };

/** Which way the ground faces at a place. -> a direction of length 1 */
export function facing(height, x, z, step = 0.1) {
    return unit([height(x - step, z) - height(x + step, z), 2 * step, height(x, z - step) - height(x, z + step)]);
}

/**
 * The place of the ground that is seen at a point of the window. eye: [x, y, z]; window: { left, right, bottom, top } in the plane z = 0;
 * across, down: shares of the window from its upper left corner. -> [x, y, z], or null where only sky is
 */
export function seenAt(height, { eye, window }, across, down, farthest = 60) {
    const x = window.left + (window.right - window.left) * across, y = window.top + (window.bottom - window.top) * down;
    const ray = [x - eye[0], y - eye[1], -eye[2]], at = (t) => ray.map((one, i) => eye[i] + one * t), over = (t) => { const [px, py, pz] = at(t); return py - height(px, pz); };
    const last = (farthest + eye[2]) / eye[2];
    for (let from = 0, to = 0.02; to < last; from = to, to += 0.02) {
        if (over(to) > 0) continue;
        let low = from, high = to;
        for (let i = 0; i < 24; i++) { const middle = (low + high) / 2; if (over(middle) > 0) low = middle; else high = middle; }
        const [px, , pz] = at(high);
        return [px, height(px, pz), pz];
    }
    return null;
}

/** The ground as a net. paint(x, z, normal) -> [r, g, b]; tile: how many units one picture is long; rowsAt(x): the z of its rows there, from near to far, as many everywhere, where they shall run along something. */
export function groundMesh(height, { left, right, near, far, step = 0.5, tile = 4, paint, rowsAt = null }) {
    const columns = Math.ceil((right - left) / step), lines = Array.from({ length: columns + 1 }, (_, c) => rowsAt?.(left + c * step)), rows = lines[0] ? lines[0].length - 1 : Math.ceil((near - far) / step), positions = [], uvs = [], colors = [], knots = [];
    for (let r = 0; r <= rows; r++) for (let c = 0; c <= columns; c++) {
        const x = left + c * step, z = lines[c]?.[r] ?? near - r * step;
        knots.push({ at: [x, height(x, z), z], uv: [x / tile, z / tile], color: [...paint(x, z, facing(height, x, z)), 1] });
    }
    for (let r = 0; r < rows; r++) for (let c = 0; c < columns; c++) {
        const a = r * (columns + 1) + c, b = a + 1, d = a + columns + 1, e = d + 1;
        for (const i of [a, b, d, b, e, d]) { positions.push(...knots[i].at); uvs.push(...knots[i].uv); colors.push(...knots[i].color); }
    }
    return { positions, uvs, colors };
}

/** A soft line through places of the ground ([x, z]), so many points between two of them. -> [[x, z], …] */
export function smooth(places, between = 8) {
    const line = [], point = (i) => places[Math.max(0, Math.min(places.length - 1, i))];
    for (let i = 0; i + 1 < places.length; i++) {
        const [p, a, b, n] = [point(i - 1), point(i), point(i + 1), point(i + 2)];
        for (let k = 0; k < between; k++) {
            const t = k / between;
            line.push([0, 1].map((j) => 0.5 * (2 * a[j] + (b[j] - p[j]) * t + (2 * p[j] - 5 * a[j] + 4 * b[j] - n[j]) * t * t + (3 * a[j] - p[j] - 3 * b[j] + n[j]) * t * t * t)));
        }
    }
    line.push(places.at(-1));
    return line;
}
