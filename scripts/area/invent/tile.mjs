// Writes a piece of a made-up map in the form of the real ones (vector tiles, the layers and classes of OpenMapTiles), so the game reads it with the same eyes. Pure.
import { PbfWriter } from 'pbf';

const EXTENT = 4096, OVER = 64; // steps in a piece; so far shapes go on beyond its edge, as in the real pieces
const TYPES = { point: 1, line: 2, area: 3 };

/** Cuts a ring at the four edges, one after the other. */
function cutRing(ring) {
    let left = ring;
    for (const [axis, side] of [[0, -1], [0, 1], [1, -1], [1, 1]]) {
        const edge = side < 0 ? -OVER : EXTENT + OVER, inside = (p) => (side < 0 ? p[axis] >= edge : p[axis] <= edge), from = left;
        left = [];
        from.forEach((p, i) => {
            const q = from[(i + 1) % from.length];
            if (inside(p)) left.push(p);
            if (inside(p) !== inside(q)) { const t = (edge - p[axis]) / (q[axis] - p[axis]); left.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
        });
        if (left.length < 3) return [];
    }
    return left;
}
/** The parts of a line that lie in the piece. */
function cutLine(line) {
    const parts = [];
    let part = null;
    for (let i = 1; i < line.length; i++) {
        const [a, b] = [line[i - 1], line[i]];
        let from = 0, to = 1;
        for (const axis of [0, 1]) {
            const d = b[axis] - a[axis];
            for (const [edge, side] of [[-OVER, -1], [EXTENT + OVER, 1]]) {
                const far = (edge - a[axis]) * side;
                if (!d) { if (far < 0) to = -1; continue; }
                const t = (edge - a[axis]) / d;
                if (d * side > 0) to = Math.min(to, t); else from = Math.max(from, t);
            }
        }
        if (from >= to) { part = null; continue; }
        const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        if (!part || from > 0) parts.push(part = [at(from)]);
        part.push(at(to));
        if (to < 1) part = null;
    }
    return parts;
}

const area = (ring) => ring.reduce((sum, [x, y], i) => { const [u, v] = ring[(i + 1) % ring.length]; return sum + x * v - u * y; }, 0);
const steps = (points) => points.map((p) => p.map(Math.round)).filter((p, i, all) => !i || p[0] !== all[i - 1][0] || p[1] !== all[i - 1][1]);

/** parts: rings, the outer one first; lines; or points. -> the numbers of the shape, or null when nothing of it lies here */
function shapeOf(kind, parts) {
    const out = [];
    let x = 0, y = 0;
    const go = ([px, py]) => { const dx = px - x, dy = py - y; x = px; y = py; out.push((dx << 1) ^ (dx >> 31), (dy << 1) ^ (dy >> 31)); };
    const draw = (points, closed) => { out.push(9); go(points[0]); out.push(((points.length - 1) << 3) | 2); points.slice(1).forEach(go); if (closed) out.push(15); };
    if (kind === 'point') {
        for (const p of steps(parts)) if (p.every((v) => v >= 0 && v < EXTENT)) { out.push(9); go(p); }
    } else if (kind === 'line') for (const line of parts.flatMap(cutLine).map(steps)) { if (line.length > 1) draw(line, false); }
    else for (const [i, ring] of parts.entries()) {
        const cut = steps(cutRing(ring));
        if (cut.length < 3 || !area(cut)) { if (i) continue; return null; }
        draw(area(cut) > 0 === (i === 0) ? cut : cut.reverse(), true);
    }
    return out.length ? out : null;
}

/** things: [{ layer, kind: 'area' | 'line' | 'point', parts, props }] in metres. place: { left, top, size } of the piece in the same metres (frame.js). -> bytes, none where nothing lies */
export function drawTile(things, { left, top, size }) {
    const layers = new Map(), at = ([x, y]) => [((x - left) / size) * EXTENT, ((top - y) / size) * EXTENT];
    for (const { layer, kind, parts, props } of things) {
        const shape = shapeOf(kind, kind === 'point' ? parts.map(at) : parts.map((part) => part.map(at)));
        if (!shape) continue;
        if (!layers.has(layer)) layers.set(layer, { keys: new Map(), values: new Map(), features: [] });
        const { keys, values, features } = layers.get(layer), place = (map, one) => { if (!map.has(one)) map.set(one, map.size); return map.get(one); };
        features.push({ type: TYPES[kind], shape, tags: Object.entries(props).filter(([, value]) => value != null).flatMap(([key, value]) => [place(keys, key), place(values, value)]) });
    }
    const pbf = new PbfWriter();
    for (const [name, { keys, values, features }] of layers) {
        pbf.writeMessage(3, (_, to) => {
            to.writeVarintField(15, 2);
            to.writeStringField(1, name);
            for (const { type, shape, tags } of features) to.writeMessage(2, (__, one) => { one.writePackedVarint(2, tags); one.writeVarintField(3, type); one.writePackedVarint(4, shape); }, null);
            for (const key of keys.keys()) to.writeStringField(3, key);
            for (const value of values.keys()) to.writeMessage(4, (__, one) => { if (typeof value === 'string') one.writeStringField(1, value); else one.writeDoubleField(3, value); }, null);
            to.writeVarintField(5, EXTENT);
        }, null);
    }
    return pbf.finish();
}
