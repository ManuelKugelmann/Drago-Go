// A way (road, path, stream) as a flat ribbon: one quad per stretch, a mitre at a slight bend, a round
// corner at a sharp one, round ends. No gaps at bends. Pure.
import { createBuilder } from './builder.js';
import { distinct, tidy } from './rings.js';

/** A round corner or end is cut into pieces of at most this angle. */
const FAN_STEP = Math.PI / 8;
/** A bend slighter than this is a plain mitre: two points shared by both stretches. */
const MITRE_UP_TO = Math.PI / 10;

/**
 * A fan of triangles around the vertex `centre` at (cx, cy). Its first and last rim vertex exist already;
 * the ones between are made here, at radius h, from the angle `from` on by `sweep` (anticlockwise if positive).
 * u of a rim vertex = u + its offset · (ux, uy). v = edge where that is 0 or 1, else 0.5 − offset · (vx, vy) / 2h.
 */
function fan(builder, centre, cx, cy, z, h, from, sweep, first, last, u, ux, uy, edge, vx, vy, r, g, b) {
    const steps = Math.max(1, Math.ceil(Math.abs(sweep) / FAN_STEP - 1e-9));
    let before = first;
    for (let k = 1; k <= steps; k++) {
        let next = last;
        if (k < steps) {
            const angle = from + (sweep * k) / steps;
            const ox = Math.cos(angle) * h, oy = Math.sin(angle) * h;
            next = builder.vertex(cx + ox, cy + oy, z, u + ox * ux + oy * uy, edge >= 0 ? edge : 0.5 - (ox * vx + oy * vy) / (2 * h), r, g, b);
        }
        if (sweep > 0) builder.triangle(centre, before, next);
        else builder.triangle(centre, next, before);
        before = next;
    }
}

/**
 * Adds a way to a builder. line: [[x, y], …] in metres; a line that ends where it starts is a loop.
 * width in metres. options: z – its height; caps – 'round' or 'butt' ends; color – [r, g, b] 0–1.
 * Triangles face up. uv: u = metres along the way, v = across it (0 left edge, 0.5 middle, 1 right edge).
 */
export function addWay(builder, line, width, { z = 0, caps = 'round', color = null } = {}) {
    let points = distinct(line);
    const ring = tidy(line);
    const closed = ring.length < points.length && ring.length >= 3;
    if (closed) points = ring;
    const n = points.length;
    if (n < 2 || !(width > 0)) return;
    const h = width / 2;
    const [r, g, b] = color ?? [1, 1, 1];

    // every stretch: its direction and where it starts along the way
    const stretches = closed ? n : n - 1;
    const dirs = new Float64Array(stretches * 2), lengths = new Float64Array(stretches), along = new Float64Array(stretches + 1);
    for (let s = 0; s < stretches; s++) {
        const p = points[s], q = points[(s + 1) % n];
        const length = Math.hypot(q[0] - p[0], q[1] - p[1]);
        dirs[s * 2] = (q[0] - p[0]) / length;
        dirs[s * 2 + 1] = (q[1] - p[1]) / length;
        lengths[s] = length;
        along[s + 1] = along[s] + length;
    }
    const total = along[stretches];

    // every point: the two vertices the arriving stretch ends in, and the two the leaving one starts from
    const inL = new Int32Array(n), inR = new Int32Array(n), outL = new Int32Array(n), outR = new Int32Array(n);
    for (let i = 0; i < n; i++) {
        const [x, y] = points[i];
        const arriving = i > 0 ? i - 1 : closed ? stretches - 1 : -1;
        const leaving = i < stretches ? i : -1;
        if (arriving < 0 || leaving < 0) {
            // an open end: square across the way, and a half circle beyond it
            const s = arriving < 0 ? leaving : arriving;
            const dx = dirs[s * 2], dy = dirs[s * 2 + 1], at = arriving < 0 ? 0 : total;
            const left = builder.vertex(x - dy * h, y + dx * h, z, at, 0, r, g, b);
            const right = builder.vertex(x + dy * h, y - dx * h, z, at, 1, r, g, b);
            if (arriving < 0) { outL[i] = left; outR[i] = right; } else { inL[i] = left; inR[i] = right; }
            if (caps !== 'round') continue;
            const centre = builder.vertex(x, y, z, at, 0.5, r, g, b);
            const side = Math.atan2(dx, -dy); // the angle of the left edge seen from the point
            if (arriving < 0) fan(builder, centre, x, y, z, h, side, Math.PI, left, right, at, dx, dy, -1, -dy, dx, r, g, b);
            else fan(builder, centre, x, y, z, h, side + Math.PI, Math.PI, right, left, at, dx, dy, -1, -dy, dx, r, g, b);
            continue;
        }
        const ax = dirs[arriving * 2], ay = dirs[arriving * 2 + 1], bx = dirs[leaving * 2], by = dirs[leaving * 2 + 1];
        const turn = Math.atan2(ax * by - ay * bx, ax * bx + ay * by);
        const seam = closed && i === 0; // where a loop closes, u jumps from the whole length back to 0
        const reach = 2 * h * Math.tan(Math.abs(turn) / 2);
        if (!seam && Math.abs(turn) < MITRE_UP_TO && lengths[arriving] > reach && lengths[leaving] > reach) {
            let mx = -(ay + by), my = ax + bx;
            const scale = h / (Math.hypot(mx, my) * Math.cos(turn / 2));
            mx *= scale;
            my *= scale;
            inL[i] = outL[i] = builder.vertex(x + mx, y + my, z, along[i], 0, r, g, b);
            inR[i] = outR[i] = builder.vertex(x - mx, y - my, z, along[i], 1, r, g, b);
            continue;
        }
        const arrived = seam ? total : along[i];
        inL[i] = builder.vertex(x - ay * h, y + ax * h, z, arrived, 0, r, g, b);
        inR[i] = builder.vertex(x + ay * h, y - ax * h, z, arrived, 1, r, g, b);
        outL[i] = builder.vertex(x - by * h, y + bx * h, z, along[i], 0, r, g, b);
        outR[i] = builder.vertex(x + by * h, y - bx * h, z, along[i], 1, r, g, b);
        if (Math.abs(turn) < 1e-9) continue;
        // the outer side of the bend is rounded; on the inner side the two stretches overlap
        const centre = builder.vertex(x, y, z, along[i], 0.5, r, g, b);
        const side = Math.atan2(ax, -ay);
        if (turn > 0) fan(builder, centre, x, y, z, h, side + Math.PI, turn, inR[i], outR[i], along[i], 0, 0, 1, 0, 0, r, g, b);
        else fan(builder, centre, x, y, z, h, side, turn, inL[i], outL[i], along[i], 0, 0, 0, 0, 0, r, g, b);
    }

    for (let s = 0; s < stretches; s++) {
        const j = (s + 1) % n;
        builder.triangle(outR[s], inR[j], inL[j]);
        builder.triangle(outR[s], inL[j], outL[s]);
    }
}

/** One way as a mesh of its own. See addWay. */
export function wayMesh(line, width, options = {}) {
    const builder = createBuilder({ colors: Boolean(options.color) });
    addWay(builder, line, width, options);
    return builder.mesh();
}
