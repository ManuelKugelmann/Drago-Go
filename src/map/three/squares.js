// The ground of a map piece, cut into squares: only those near the child are made, and only those in sight are drawn.
// Each is also cut along the net of the land (relief.js), so it lies on hills without gaps. Pure.
import { RUNS } from './ground.js';
import { NET_M } from './relief.js';

/** A whole number of meshes of the net. */
export const SQUARE_M = NET_M * 8;
/** A place in a square is told in steps of its side / FINE: half a centimetre. */
const FINE = 65535;
/** Metres along and across a way are told in so many steps each; NOWHERE: this is no way. */
export const WAY_STEPS = 16, NOWHERE = 65535;
/** A river tells its current instead: each part of the direction, -1..1, as CURRENT + part * CURRENT_STEPS. */
export const CURRENT = 63000, CURRENT_STEPS = 2000;
/** A very long way begins anew after so many steps, so that its numbers stay well below those of a river. */
const LONGEST = 32000;

/**
 * Sorts the triangles of a flat mesh into squares. edges: [x0, y0, x1, y1] of the piece.
 * -> [{ col, row, edges: what of the square belongs to the piece, triangles: where they begin in mesh.indices, in their order }]
 */
export function squaresOf({ positions, indices }, [x0, y0, x1, y1]) {
    const squares = new Map();
    for (let row = Math.floor(y0 / SQUARE_M); row * SQUARE_M < y1; row++) {
        for (let col = Math.floor(x0 / SQUARE_M); col * SQUARE_M < x1; col++) {
            const left = col * SQUARE_M, low = row * SQUARE_M;
            squares.set(`${col}/${row}`, { col, row, edges: [Math.max(x0, left), Math.max(y0, low), Math.min(x1, left + SQUARE_M), Math.min(y1, low + SQUARE_M)], triangles: [] });
        }
    }
    for (let t = 0; t < indices.length; t += 3) {
        const a = indices[t] * 3, b = indices[t + 1] * 3, c = indices[t + 2] * 3;
        const right = Math.floor(Math.max(positions[a], positions[b], positions[c]) / SQUARE_M), high = Math.floor(Math.max(positions[a + 1], positions[b + 1], positions[c + 1]) / SQUARE_M);
        for (let row = Math.floor(Math.min(positions[a + 1], positions[b + 1], positions[c + 1]) / SQUARE_M); row <= high; row++) {
            for (let col = Math.floor(Math.min(positions[a], positions[b], positions[c]) / SQUARE_M); col <= right; col++) squares.get(`${col}/${row}`)?.triangles.push(t);
        }
    }
    return [...squares.values()];
}

/** The part of a convex outline [x, y, x, y, …] where a·x + b·y + c >= 0. */
function half(outline, a, b, c) {
    const out = [];
    for (let i = 0; i < outline.length; i += 2) {
        const x = outline[i], y = outline[i + 1], k = (i + 2) % outline.length, nx = outline[k], ny = outline[k + 1];
        const here = a * x + b * y + c, there = a * nx + b * ny + c;
        if (here >= 0) out.push(x, y);
        if ((here > 0 && there < 0) || (here < 0 && there > 0)) {
            const share = here / (here - there);
            out.push(x + (nx - x) * share, y + (ny - y) * share);
        }
    }
    return out;
}

/** From the lowest to the highest number at every second place, starting with `first`. */
function span(outline, first) {
    let low = Infinity, high = -Infinity;
    for (let i = first; i < outline.length; i += 2) { low = Math.min(low, outline[i]); high = Math.max(high, outline[i]); }
    return [low, high];
}

/** Calls part(outline) for every piece of a convex outline that lies in one triangle of the net. */
function alongNet(outline, part) {
    const [left, right] = span(outline, 0);
    let rest = outline;
    for (let i = Math.floor(left / NET_M); i * NET_M < right && rest.length >= 6; i++) {
        const last = (i + 1) * NET_M >= right, column = last ? rest : half(rest, -1, 0, (i + 1) * NET_M);
        if (!last) rest = half(rest, 1, 0, -(i + 1) * NET_M);
        const [low, high] = span(column, 1);
        let above = column;
        for (let j = Math.floor(low / NET_M); j * NET_M < high && above.length >= 6; j++) {
            const top = (j + 1) * NET_M >= high, cell = top ? above : half(above, 0, -1, (j + 1) * NET_M);
            if (!top) above = half(above, 0, 1, -(j + 1) * NET_M);
            part(half(cell, 1, -1, (j - i) * NET_M));
            part(half(cell, -1, 1, (i - j) * NET_M));
        }
    }
}

const nowhere = () => [NOWHERE, NOWHERE];
/** For a triangle of a way: (x, y) -> how far along and across the way that is, in steps; of a river: its current there. */
function wayAt(positions, along, a, b, c) {
    if (!along || along[a * 2] === -1) return nowhere;
    const ax = positions[a * 3], ay = positions[a * 3 + 1], bx = positions[b * 3] - ax, by = positions[b * 3 + 1] - ay, cx = positions[c * 3] - ax, cy = positions[c * 3 + 1] - ay, area = bx * cy - by * cx;
    if (Math.abs(area) < 1e-6) return nowhere;
    const u = along[a * 2], v = along[a * 2 + 1], ub = along[b * 2] - u, vb = along[b * 2 + 1] - v, uc = along[c * 2] - u, vc = along[c * 2 + 1] - v;
    const river = u < -1, all = !river || (along[b * 2] < -1 && along[c * 2] < -1);
    if (!all) return nowhere;
    const back = Math.floor((Math.max(0, Math.min(u, u + ub, u + uc)) * WAY_STEPS) / LONGEST) * LONGEST, steps = (n) => Math.max(0, Math.min(NOWHERE - 1, Math.round(n)));
    return (x, y) => {
        const p = ((x - ax) * cy - (y - ay) * cx) / area, q = (bx * (y - ay) - by * (x - ax)) / area;
        if (river) return [steps(CURRENT + (u - RUNS + ub * p + uc * q) * CURRENT_STEPS), steps(CURRENT + (v + vb * p + vc * q) * CURRENT_STEPS)];
        return [steps((u + ub * p + uc * q) * WAY_STEPS - back), steps((v + vb * p + vc * q) * WAY_STEPS)];
    };
}

/**
 * Makes one square. mesh: { positions, colors, surfaces, along, indices } (ground.js), each triangle of one colour and surface.
 * -> { points: x, y of every corner, 0..FINE across the square, looks: its red, green, blue and surface, ons: where on its way it lies, indices: what lies on top comes first }
 */
export function cutSquare({ positions, colors, surfaces, along, indices }, { col, row, edges: [x0, y0, x1, y1], triangles }) {
    const points = [], looks = [], ons = [], corners = [], known = new Map(), kinds = new Map();
    const left = col * SQUARE_M, low = row * SQUARE_M, fine = FINE / SQUARE_M;
    for (const t of [...triangles].reverse()) {
        const a = indices[t] * 3, b = indices[t + 1] * 3, c = indices[t + 2] * 3;
        let outline = [positions[a], positions[a + 1], positions[b], positions[b + 1], positions[c], positions[c + 1]];
        if (outline.some((n, i) => (i % 2 ? n < y0 || n > y1 : n < x0 || n > x1))) outline = half(half(half(half(outline, 1, 0, -x0), -1, 0, x1), 0, 1, -y0), 0, -1, y1);
        if (outline.length < 6) continue;
        const look = [colors[a], colors[a + 1], colors[a + 2]].map((part) => Math.round(Math.min(1, part) * 255)), surface = surfaces[indices[t]];
        const name = ((look[0] * 256 + look[1]) * 256 + look[2]) * 32 + surface;
        if (!kinds.has(name)) kinds.set(name, kinds.size);
        const kind = kinds.get(name) * 2 ** 32, on = wayAt(positions, along, indices[t], indices[t + 1], indices[t + 2]);
        const corner = (x, y) => {
            const px = Math.max(0, Math.min(FINE, Math.round((x - left) * fine))), py = Math.max(0, Math.min(FINE, Math.round((y - low) * fine))), key = kind + px * 65536 + py;
            const [u, v] = on(x, y);
            let at = known.get(key);
            if (at === undefined || ons[at * 2] !== u || ons[at * 2 + 1] !== v) {
                known.set(key, at = points.length / 2);
                points.push(px, py);
                looks.push(...look, surface);
                ons.push(u, v);
            }
            return at;
        };
        alongNet(outline, (part) => {
            if (part.length < 6) return;
            const ring = [];
            for (let i = 0; i < part.length; i += 2) ring.push(corner(part[i], part[i + 1]));
            for (let i = 2; i < ring.length; i++) {
                const [p, q, r] = [ring[0], ring[i - 1], ring[i]];
                // what has no area left is not worth drawing
                if ((points[q * 2] - points[p * 2]) * (points[r * 2 + 1] - points[p * 2 + 1]) > (points[r * 2] - points[p * 2]) * (points[q * 2 + 1] - points[p * 2 + 1])) corners.push(p, q, r);
            }
        });
    }
    return { points: Uint16Array.from(points), looks: Uint8Array.from(looks), ons: Uint16Array.from(ons), indices: points.length / 2 < 65536 ? Uint16Array.from(corners) : Uint32Array.from(corners) };
}
