// The ribbon a child has tied round the neck of a dragon as a 3D form: a band of cloth that lies on its skin, low round the neck, a small bow in front and two short ends that hang down over its breast.
// A small net of its own that hangs on the same bones, so it is tied and taken off without touching the dragon. Pure.
import { RIBBONS } from '../../data/ribbons.js';
import { SPECIES } from '../../data/dragons.js';

const SKIN = 1.5, FAR = 0.3; // rougher is no skin; so far from the middle of its neck that is looked for at the most, heights
const LEVELS = [0.16, 0.1, 0.25, 0.36, 0.5]; // where on its neck: so much of the skin there goes with the head, the first of them that goes all round. So it is found on every build, on a small one without a neck, too
const BAND = { wide: 0.031, round: 22, over: [0.006, 0.01, 0.006] }; // over: how far its edges and its middle lie over the skin
const LOOP = { long: 0.066, wide: 0.046, deep: 0.017, up: 0.26, back: 0.22, steps: 8 }, KNOT = [0.015, 0.018, 0.016], END = { long: 0.105, wide: [0.018, 0.031], out: 0.34, turn: 0.6, steps: 5, notch: 0.014 }; // back: how far a loop leans to its throat, turn: how far an end is turned out of the front, radians
const INSIDE = 0.66, TIGHT = 0.74; // how much darker the inside of a loop is, and the folds at the knot

const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (way) => { const size = Math.hypot(...way) || 1; return way.map((value) => value / size); };
const categories = new Map(SPECIES.map(({ id, category }) => [id, category]));

/** dragon: { species, category?, ribbon? } -> the colour of its ribbon, [red, green, blue] 0..1, or null: it wears none */
export function ribbonTone({ species, category, ribbon }) {
    if (ribbon !== true) return null;
    const hex = RIBBONS[category ?? categories.get(species)] ?? RIBBONS.forest;
    return [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255);
}

/**
 * net: { positions, index, rough, held, weights } of the dragon at rest, at: { bone: [x, y, z] }
 * -> { position, normal, cloth: [0 in its middle .. 1 at its edges, how light], skinIndex, skinWeight, index } in lists as a geometry wants them, or null: no neck was found
 */
export function ribbonOf({ positions, index, rough, held, weights }, at) {
    const keys = Object.keys(at), skull = ['head', 'jaw'].map((key) => keys.indexOf(key)), side = [0, 0, 1];
    /** It moves as the skin under it does. */
    const pullOf = ({ face, shares }) => {
        const sums = new Map();
        face.forEach((k, n) => { for (let j = k * 4; j < k * 4 + 4; j++) if (weights[j]) sums.set(held[j], (sums.get(held[j]) ?? 0) + weights[j] * Math.max(0, shares[n])); });
        const most = [...sums].sort((a, b) => b[1] - a[1]).slice(0, 4), all = most.reduce((sum, [, much]) => sum + much, 0);
        return [0, 1, 2, 3].map((n) => [most[n]?.[0] ?? 0, (most[n]?.[1] ?? 0) / all]);
    };
    const list = { position: [], cloth: [], skinIndex: [], skinWeight: [] }, triangles = [];
    const put = (place, pull, light, edge = 0) => { list.position.push(...place); list.cloth.push(Math.abs(edge), light); pull.forEach(([bone, much]) => { list.skinIndex.push(bone); list.skinWeight.push(much); }); return list.position.length / 3 - 1; };
    /** Rows of points, each as long as the next: a piece of cloth. */
    const cloth = (rows) => { for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j + 1 < rows[i].length; j++) triangles.push(rows[i][j], rows[i + 1][j], rows[i][j + 1], rows[i][j + 1], rows[i + 1][j], rows[i + 1][j + 1]); };

    let across = null, front = null, low = null, skin = null, ring = null;
    for (const level of LEVELS) {
        const round = roundAt({ positions, index, rough, held, weights }, skull, level);
        if (!round) continue;
        [across, low] = [round.up, round.middle];
        front = [across[1], -across[0], 0];
        skin = skinAround({ positions, index, rough }, low);
        const columns = Array.from({ length: BAND.round }, (_, i) => {
            const turn = (i / BAND.round) * 2 * Math.PI, way = add(front.map((value) => value * Math.cos(turn)), side, Math.sin(turn));
            return { way, hits: [-0.5, 0, 0.5].map((share) => skin(add(low, across, share * BAND.wide), way)) };
        });
        if (columns.every(({ hits }) => hits.every(Boolean))) { ring = columns.map((column) => ({ ...column, pull: pullOf(column.hits[1]) })); break; }
    }
    if (!ring) return null;
    const rings = ring.map(({ way, hits, pull }) => hits.map((hit, n) => put(add(hit.at, way, BAND.over[n]), pull, 1, n - 1))); // each column goes with the skin in its middle: so it stays as wide where the neck bends
    cloth([...rings, rings[0]]);

    const { pull, hits: [, first] } = ring[0], knot = add(first.at, front, BAND.over[1] + KNOT[0] * 0.5);
    for (const hand of [-1, 1]) {
        const out = unit(add(add(side.map((value) => value * hand), across, LOOP.up), front, -LOOP.back)), wide = unit(add(across, out, -dot(across, out)));
        cloth(Array.from({ length: LOOP.steps + 1 }, (_, i) => { // out in front, back behind that
            const share = i / LOOP.steps, open = Math.sin(Math.PI * share), middle = add(add(knot, out, LOOP.long * open ** 0.8), front, LOOP.deep * Math.sin(2 * Math.PI * share) + 0.004), half = LOOP.wide * (0.24 + 0.76 * open) * 0.5, light = (share > 0.5 ? INSIDE : 1) * (TIGHT + (1 - TIGHT) * open);
            return [-1, 0, 1].map((n) => put(add(add(middle, wide, half * n), front, n ? 0 : 0.005), pull, light, n));
        }));
        cloth(Array.from({ length: END.steps + 1 }, (_, i) => {
            const share = i / END.steps, drop = END.long * share, half = (END.wide[0] + (END.wide[1] - END.wide[0]) * share) * 0.5, aside = hand * (0.006 + END.out * drop);
            return [-1, 0, 1].map((n) => {
                const ahead = half * n * -hand * Math.sin(END.turn * share), place = [knot[0] + 0.004 * Math.sin(share * 5 + hand) + ahead, knot[1] - drop + (n === 0 && i === END.steps ? END.notch : 0) - 0.2 * half * n * hand, knot[2] + aside + half * n * Math.cos(END.turn * share)];
                const breast = skin([low[0], place[1], place[2]], [1, 0, 0], true); // it lies on that where it stands out
                return put([Math.max(place[0], (breast?.at[0] ?? -1) + 0.008 + END.wide[1] * 0.3 * share + ahead), place[1], place[2]], pull, TIGHT + (1 - TIGHT) * Math.min(1, share * 2.5), i === END.steps ? 1 : n);
            });
        }));
    }
    const rows = 4, round = 7;
    cloth(Array.from({ length: rows + 1 }, (_, i) => Array.from({ length: round + 1 }, (_, j) => {
        const high = (i / rows - 0.5) * Math.PI, turn = (j / round) * 2 * Math.PI, way = [Math.cos(high) * Math.cos(turn) * KNOT[0], Math.sin(high) * KNOT[1], Math.cos(high) * Math.sin(turn) * KNOT[2]];
        return put(add(add(add(knot, front, way[0] + 0.006), across, way[1]), side, way[2]), pull, 0.9 + 0.12 * Math.sin(high));
    })));
    return { ...list, normal: normalsOf(list.position, triangles), index: triangles };
}

/** Where so much of its skin goes with its head: a line all round it. -> { middle, up: across the plane it lies in, towards its head }, or null */
function roundAt({ positions, index, rough, held, weights }, skull, level) {
    const headed = (k) => { let much = 0; for (let j = k * 4; j < k * 4 + 4; j++) if (skull.includes(held[j])) much += weights[j]; return much; };
    let middle = [0, 0, 0], way = [0, 0, 0], long = 0;
    for (let i = 0; i < index.length; i += 3) {
        const face = [index[i], index[i + 1], index[i + 2]];
        if (!face.every((k) => rough[k] >= 0 && rough[k] < SKIN)) continue;
        const much = face.map(headed), above = much.map((value) => value > level), many = above.filter(Boolean).length;
        if (many === 0 || many === 3) continue;
        const alone = above.indexOf(many === 1), ends = [1, 2].map((step) => { const k = (alone + step) % 3, share = (level - much[alone]) / (much[k] - much[alone]); return [0, 1, 2].map((n) => positions[face[alone] * 3 + n] * (1 - share) + positions[face[k] * 3 + n] * share); });
        const [from, to] = many === 1 ? ends : ends.reverse(), size = Math.hypot(...add(to, from, -1));
        middle = add(middle, add(from, to), size / 2);
        way = add(way, cross(from, to));
        long += size;
    }
    if (!long) return null;
    return { middle: [middle[0] / long, middle[1] / long, 0], up: unit([way[0], way[1], 0].map((value) => value * Math.sign(way[1]))) };
}

/** -> (from, way, last) => the skin that way: { at, face: its corners, shares: of each of them }, the nearest, or the last one; null: none. It is asked some hundred times, so it makes nothing new on the way. */
function skinAround({ positions, index, rough }, middle) {
    const faces = [], from = [];
    for (let i = 0; i < index.length; i += 3) {
        const face = [index[i], index[i + 1], index[i + 2]];
        if (!face.every((k) => rough[k] >= 0 && rough[k] < SKIN && Math.hypot(positions[k * 3] - middle[0], positions[k * 3 + 1] - middle[1], positions[k * 3 + 2]) < FAR * 1.4)) continue;
        faces.push(face);
        for (let n = 0; n < 3; n++) from.push(positions[face[0] * 3 + n]);
        for (const k of [1, 2]) for (let n = 0; n < 3; n++) from.push(positions[face[k] * 3 + n] - positions[face[0] * 3 + n]);
    }
    const net = Float64Array.from(from);
    return ([x, y, z], [dx, dy, dz], last = false) => {
        let best = -1, far = last ? 0.01 : FAR, bu = 0, bv = 0;
        for (let i = 0; i < net.length; i += 9) {
            const ex = net[i + 3], ey = net[i + 4], ez = net[i + 5], fx = net[i + 6], fy = net[i + 7], fz = net[i + 8], px = dy * fz - dz * fy, py = dz * fx - dx * fz, pz = dx * fy - dy * fx, whole = ex * px + ey * py + ez * pz;
            if (whole < 1e-9 && whole > -1e-9) continue;
            const ox = x - net[i], oy = y - net[i + 1], oz = z - net[i + 2], u = (ox * px + oy * py + oz * pz) / whole;
            if (u < -1e-4 || u > 1.0001) continue;
            const qx = oy * ez - oz * ey, qy = oz * ex - ox * ez, qz = ox * ey - oy * ex, v = (dx * qx + dy * qy + dz * qz) / whole, out = (fx * qx + fy * qy + fz * qz) / whole;
            if (v < -1e-4 || u + v > 1.0001 || out < 0.01 || out > FAR || (last ? out < far : out > far)) continue;
            [best, far, bu, bv] = [i / 9, out, u, v];
        }
        return best < 0 ? null : { at: [x + dx * far, y + dy * far, z + dz * far], face: faces[best], shares: [1 - bu - bv, bu, bv] };
    };
}

/** Points in the same place share theirs, or a seam would be seen. */
function normalsOf(position, triangles) {
    const sums = new Map(), keyOf = (k) => [0, 1, 2].map((n) => Math.round(position[k * 3 + n] * 1e5)).join(), place = (k) => position.slice(k * 3, k * 3 + 3);
    for (let i = 0; i < triangles.length; i += 3) {
        const [a, b, c] = triangles.slice(i, i + 3), way = cross(add(place(b), place(a), -1), add(place(c), place(a), -1));
        for (const k of [a, b, c]) sums.set(keyOf(k), add(sums.get(keyOf(k)) ?? [0, 0, 0], way));
    }
    return Array.from({ length: position.length / 3 }, (_, k) => unit(sums.get(keyOf(k)) ?? [1, 0, 0])).flat();
}
