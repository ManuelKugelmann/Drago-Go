// Ground with a shape of its own for the scenes in depth: a hill, a trodden way over it, stones that lie in it. Everything has its place in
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
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mix = (a, b, t) => a.map((one, i) => one + (b[i] - one) * t);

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

const ACROSS = [[-1, 0], [-0.72, 0.92], [0, 1], [0.72, 0.92], [1, 0]]; // the way runs out into the grass at both sides

/** A trodden way on the ground, for a soft mesh. line: [[x, z], …]; wide(i): half its width at each point; color: [r, g, b]. */
export function wayMesh(height, line, { wide, color, lift = 0.03, tile = 2 }) {
    const rows = line.map(([x, z], i) => {
        const [ax, az] = line[Math.max(0, i - 1)], [bx, bz] = line[Math.min(line.length - 1, i + 1)], long = Math.hypot(bx - ax, bz - az) || 1, side = [-(bz - az) / long, (bx - ax) / long];
        return ACROSS.map(([k, alpha]) => {
            const reach = k * wide(i) * (1 + 0.12 * Math.sin(i * 1.7 + k * 3)), px = x + side[0] * reach, pz = z + side[1] * reach;
            return { at: [px, height(px, pz) + lift, pz], uv: [px / tile, pz / tile], color: [...color.map((one) => one * alpha), alpha] };
        });
    });
    const positions = [], uvs = [], colors = [];
    for (let i = 0; i + 1 < rows.length; i++) for (let k = 0; k + 1 < ACROSS.length; k++) {
        for (const knot of [rows[i][k], rows[i][k + 1], rows[i + 1][k], rows[i][k + 1], rows[i + 1][k + 1], rows[i + 1][k]]) { positions.push(...knot.at); uvs.push(...knot.uv); colors.push(...knot.color); }
    }
    return { positions, uvs, colors };
}

const CORNERS = 18, LIGHT = unit([-0.45, 0.8, 0.4]);
const LEVEL = 0.3; // a stone lies a little more level than the ground under it

/**
 * A flat stone that lies in the ground. at: [x, z]; radius; high: how far it stands out; seed: gives it its outline; color(shine) -> [r, g, b],
 * shine: 0 turned away from the light .. 1 full in it.
 * -> { mesh, top: { middle, right, up }: the flat part of it, up points up the hill }
 */
export function stoneMesh(height, { at: [x, z], radius, high, seed, color, tile = 1.4 }) {
    const normal = unit(mix(facing(height, x, z), [0, 1, 0], LEVEL)), right = unit(cross(normal, [0, 0, 1])), up = unit(cross(normal, right));
    const middle = [x, height(x, z), z].map((one, i) => one + normal[i] * high);
    const edge = Array.from({ length: CORNERS }, (_, i) => { const turn = (i / CORNERS) * 2 * Math.PI; return { turn, wide: 1 + 0.07 * Math.sin(turn * 2 + seed) + 0.05 * Math.sin(turn * 3 + seed * 1.7) + 0.025 * Math.sin(turn * 7 + seed * 2.3) }; });
    const ring = (share, down) => edge.map(({ turn, wide }) => {
        const out = [0, 1, 2].map((i) => right[i] * Math.cos(turn) + up[i] * Math.sin(turn));
        return { at: middle.map((one, i) => one + out[i] * radius * wide * share - normal[i] * down), out };
    });
    const rings = [ring(0.84, 0), ring(0.97, high * 0.22), ring(1.03, high * 0.6), ring(1, high * 1.6)], lean = [0, 0.55, 0.95, 1]; // lean: how far each ring faces outwards
    const shade = (out, share) => { const face = unit(mix(normal, out, share)); return Math.max(0, face[0] * LIGHT[0] + face[1] * LIGHT[1] + face[2] * LIGHT[2]); };
    const positions = [], uvs = [], colors = [];
    const put = ({ at, out }, ringAt, i) => {
        positions.push(...at);
        uvs.push(...(ringAt < 2 ? [at[0] / tile + seed, at[2] / tile] : [(i / CORNERS) * 4, ringAt * 0.3]));
        colors.push(...color(shade(out, lean[ringAt])), 1);
    };
    const heart = { at: middle, out: normal };
    for (let i = 0; i < CORNERS; i++) {
        const j = (i + 1) % CORNERS;
        put(heart, 0, i); put(rings[0][i], 0, i); put(rings[0][j], 0, i + 1);
        for (let r = 0; r + 1 < rings.length; r++) for (const [ringAt, k, turn] of [[r, i, i], [r + 1, i, i], [r, j, i + 1], [r, j, i + 1], [r + 1, i, i], [r + 1, j, i + 1]]) put(rings[ringAt][k], ringAt, turn);
    }
    return { mesh: { positions, uvs, colors }, top: { middle, right, up } };
}

/** A picture that lies flat on a stone or on the ground, for a soft mesh. top: of stoneMesh(); wide, tall: units; shift: units along right and up. */
export function layOn({ middle, right, up }, { wide, tall, shift = [0, 0], lift = 0.012 }) {
    const normal = cross(right, up), corner = (a, b) => middle.map((one, i) => one + right[i] * (a * wide + shift[0]) + up[i] * (b * tall + shift[1]) + normal[i] * lift);
    const corners = [[-0.5, -0.5, 0, 1], [0.5, -0.5, 1, 1], [-0.5, 0.5, 0, 0], [0.5, -0.5, 1, 1], [0.5, 0.5, 1, 0], [-0.5, 0.5, 0, 0]];
    return { positions: corners.flatMap(([a, b]) => corner(a, b)), uvs: corners.flatMap(([, , u, v]) => [u, v]) };
}
