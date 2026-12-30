// The eyes of a dragon as a 3D form are bodies of their own that turn behind openings in its skin (shade.js, EYE). Round each eye its skin is cut out, and lids are sewn in: a round shell the eyeball fits into, in which the opening is cut as a curve. Pure.
import { PIECE } from './rig.js';

/** Heights: half an eye of size 1. */
export const EYE_SIZE = 0.042;
/** In halves of an eye: how far the lids and the eyeball lie from its middle, and how far that lies behind the place of the eye on the skin. */
export const LIDS = 1.3, BEHIND = 1.27;
export const BALL = 1.23;
/** What `rough` says of a point of an eyeball. */
export const EYEBALL = 5;
const SHELL = [0.5, 1.0], ROUND = 14; // the rings of the lids, radians from the way it looks, and corners in each
const FRONT = [0.55, 1.05, 1.45], AROUND = 10, BACK = 0.93; // the same of the eyeball: its back is not seen, and its last ring lies so much deeper, under the skin round the lids
const UNDER = 0.98; // of the way to that skin, where this is nearer
const CUT = [1.25, 1.35, 1.15, 1.3, 1.45, 1.2, 1.05, 1.55, 1.1, 1.65, 1, 0.95, 1.75, 0.9, 0.85, 1.85]; // halves of an eye: skin so near is cut out; the first with which the hole has one rim
const SLOPES = 0.34;
const NEXT = 1.1; // halves of an eye over and under it: the skin next to that lends its lids its colour
const FAR = 2.6, WHOLE = 5; // skin so far off is no island in the hole; so often its rim is made one ring
const DEPTH = 2.2; // what lies deeper is so many times nearer: at the side of a slim head the skin falls away behind the eye

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => { const long = Math.hypot(...a) || 1; return a.map((value) => value / long); };
const sum = (...parts) => [0, 1, 2].map((k) => parts.reduce((all, [way, much]) => all + way[k] * much, 0));
const mirrored = ([x, y, z]) => [x, y, -z];

/** eye: { at, to: as in the sockets of a rig, seat: the place on the skin under it, if it stands out, size: against an eye of size 1, form: of dragonEyeballs.js } -> { half, at, middle, axes: [ahead, up, aside], form: along each of these } */
export function eyeOf({ at, seat = at, to, size, form: [deep, high] }) {
    const half = EYE_SIZE * size, ahead = unit(to), up = unit(sum([[0, 1, 0], 1], [ahead, -ahead[1]])), aside = [ahead[1] * up[2] - ahead[2] * up[1], ahead[2] * up[0] - ahead[0] * up[2], ahead[0] * up[1] - ahead[1] * up[0]];
    return { half, at, seat, middle: sum([at, 1], [ahead, -BEHIND * half * deep]), axes: [ahead, up, aside], form: [deep, high, 1] };
}

const wayOf = (turn, round) => [Math.cos(turn), Math.sin(turn) * Math.cos(round), Math.sin(turn) * Math.sin(round)];
const pointOf = ({ half, middle, axes, form }, way, far) => sum([middle, 1], ...axes.map((axis, k) => [axis, way[k] * form[k] * far * half]));
const facesOf = ({ axes, form }, way) => unit(sum(...axes.map((axis, k) => [axis, way[k] / form[k]])));

/** One point in the middle and rings round it -> { turns: [radians from the way it looks, round it], corners } */
function shellOf(rings, around) {
    const turns = [[0, 0]], corners = [], point = (ring, k) => (ring ? 1 + (ring - 1) * around + (k % around) : 0);
    rings.forEach((turn, n) => { for (let k = 0; k < around; k++) {
        turns.push([turn, (k / around) * Math.PI * 2]);
        corners.push(point(n, k), point(n + 1, k), point(n + 1, k + 1));
        if (n) corners.push(point(n, k), point(n + 1, k + 1), point(n, k + 1));
    } });
    return { turns, corners };
}

/** The front of both eyeballs, lids: of lidsOf(), which cover them -> { at: points, out: normals, corners } */
export function ballsOf(eye, lids) {
    const { turns, corners } = shellOf(FRONT, AROUND), ways = turns.map(([turn, round]) => wayOf(turn, round)), skin = lids && { positions: lids.at.slice(0, lids.at.length / 2).flat(), index: lids.corners.slice(0, lids.corners.length / 2) }, all = skin && Array.from({ length: skin.index.length / 3 }, (_, k) => k * 3);
    const far = turns.map(([turn], i) => { const most = BALL * (turn === FRONT.at(-1) ? BACK : 1); return !skin || turn < SHELL.at(-1) ? most : Math.min(most, UNDER * skinAt(skin, eye, all, ways[i]).far); }); // where it goes on under the skin of its face it lies under that
    const at = ways.map((way, i) => pointOf(eye, way, far[i])), out = ways.map((way) => facesOf(eye, way));
    return { at: [...at, ...at.map(mirrored)], out: [...out, ...out.map(mirrored)], corners: [...corners, ...turned(corners, at.length)] };
}
/** The corners of the other side: a mirror image runs the other way round. */
const turned = (corners, many) => corners.map((_, i) => corners[i - (i % 3) + [0, 2, 1][i % 3]] + many);

const HOLLOW = { from: 0.62, rises: 0.22, rest: 0.3, ends: [1.7, 2.9] }; // halves of an eye: skin beside its lids lies no higher than so much before the middle of the ball, and a little more farther away; what is left of it above that; where it ends
/** Nothing of its face stands before its eyes: the skin round both lies in a shallow hollow. Changes `positions`. */
export function hollowed(positions, { pieces, rough }, { half, middle, axes, form }) {
    for (let i = 0; i < pieces.length; i++) {
        if (pieces[i] !== PIECE.body || rough[i] < 0 || rough[i] >= EYEBALL) continue;
        const z = positions[i * 3 + 2], side = z < 0 ? -1 : 1, off = [positions[i * 3] - middle[0], positions[i * 3 + 1] - middle[1], z * side - middle[2]];
        if (Math.hypot(...off) > HOLLOW.ends[1] * 1.5 * half) continue;
        const [ahead, up, aside] = axes.map((axis, k) => dot(off, axis) / form[k] / half), wide = Math.hypot(up, aside), over = ahead - HOLLOW.from - HOLLOW.rises * wide;
        if (over <= 0) continue;
        const t = Math.min(1, Math.max(0, (HOLLOW.ends[1] - wide) / (HOLLOW.ends[1] - HOLLOW.ends[0]))), back = over * (1 - HOLLOW.rest) * t * t * (3 - 2 * t) * form[0] * half;
        positions[i * 3] -= axes[0][0] * back;
        positions[i * 3 + 1] -= axes[0][1] * back;
        positions[i * 3 + 2] = side * Math.max(z * side * 0.6, z * side - axes[0][2] * back); // the line in the middle stays there
    }
}

/** The edges of these triangles that none of them shares: [corner, next corner, triangle, which of its corners]. named: the corners of one */
function rimOf(patch, named) {
    const edges = new Map();
    for (const k of patch) named(k).forEach((a, n, three) => { const b = three[(n + 1) % 3]; if (a !== b) edges.set(`${a} ${b}`, [a, b, k, n]); });
    return [...edges.values()].filter(([a, b]) => !edges.has(`${b} ${a}`));
}
/** Which of the triangles `around` cannot be reached from outside without going over the patch: islands in the hole. */
function alone(around, patch, named, outside) {
    const sides = new Map(), left = new Set(around.filter((k) => !patch.has(k)));
    for (const k of left) named(k).forEach((a, n, three) => { const b = three[(n + 1) % 3], key = a < b ? `${a} ${b}` : `${b} ${a}`; sides.set(key, [...(sides.get(key) ?? []), k]); });
    const next = [...left].filter(outside);
    next.forEach((k) => left.delete(k));
    while (next.length) named(next.pop()).forEach((a, n, three) => { const b = three[(n + 1) % 3]; for (const k of sides.get(a < b ? `${a} ${b}` : `${b} ${a}`) ?? []) if (left.delete(k)) next.push(k); });
    return left;
}

/** The skin round the left eye. -> { patch: the places of its triangles in the index, rim: [[corner, next corner, the third one of what was cut out there], ...] round the hole, seen from outside against the clock, left: how many edges of others there are }, null: there is no skin */
function holeOf({ positions, pieces, rough, index, ends }, { half, at: ball, seat: at, axes, form }) {
    const alike = new Map(), first = [], many = pieces.length / 2, off = new Float32Array(many).fill(Infinity);
    for (let i = 0; i < many; i++) {
        if (pieces[i] !== PIECE.body || rough[i] < 0 || rough[i] > 1.5) continue;
        const place = positions.subarray(i * 3, i * 3 + 3), from = [0, 1, 2].map((k) => place[k] - at[k]);
        off[i] = Math.hypot(...axes.map((axis, k) => dot(from, axis) / (k ? form[k] : DEPTH))) / half;
        if (off[i] > 4) continue;
        const key = `${place[0].toFixed(5)} ${place[1].toFixed(5)} ${place[2].toFixed(5)}`; // on a seam of its painting two points lie in one place
        if (!alike.has(key)) alike.set(key, i);
        first[i] = alike.get(key);
    }
    let best = null;
    const more = 1 + SLOPES * Math.hypot(...at.map((value, k) => value - ball[k])) / half; // round a dome farther out: its sides run down gently
    const around = [], named = (k) => [first[index[k]], first[index[k + 1]], first[index[k + 2]]];
    for (let k = 0; k < ends[0] / 2; k += 3) if (named(k).every((i) => i !== undefined)) around.push(k);
    for (const near of CUT.map((one) => one * more)) {
        const patch = new Set(around.filter((k) => [0, 1, 2].some((n) => off[index[k + n]] < near)));
        let rim = [];
        for (let round = 0; round < WHOLE; round++) {
            alone(around, patch, named, (k) => [0, 1, 2].some((n) => off[index[k + n]] > FAR * more)).forEach((k) => patch.add(k));
            rim = rimOf(patch, named);
            const seen = new Set(), twice = new Set(rim.map(([a]) => a).filter((a) => seen.has(a) || !seen.add(a)));
            if (!twice.size) break;
            for (const k of around) if (named(k).some((i) => twice.has(i))) patch.add(k); // where it touches itself in one corner
        }
        const next = new Map(rim.map((edge) => [edge[0], edge])), rings = [];
        while (next.size) {
            const [start] = next.keys(), ring = [];
            let one = start;
            while (next.has(one)) { const [, to, k, n] = next.get(one); next.delete(one); ring.push([index[k + n], index[k + ((n + 1) % 3)], index[k + ((n + 2) % 3)]]); one = to; }
            if (ring.some(([i]) => off[i] >= near)) rings.push({ ring, whole: one === start });
        }
        const { ring, whole } = rings.reduce((a, b) => (b.whole && (!a.whole || b.ring.length > a.ring.length) ? b : a), {}), left = rings.reduce((sum, one) => sum + one.ring.length, 0) - (ring?.length ?? 0);
        if (whole && (!best || left < best.left)) best = { patch: [...patch], rim: ring, left };
        if (best?.left === 0) return best;
    }
    return best; // a few small ones stay open: they lie under its lids
}

/** Where a ray from the middle of the eye goes through the skin there. -> { mixed: [[point of the net, its share], ...], far: how far the nearest skin there is, in halves of an eye } */
function skinAt({ positions, index }, { middle, axes, form, half }, patch, way) {
    const [rx, ry, rz] = sum(...axes.map((axis, k) => [axis, way[k] * form[k] * half])), [mx, my, mz] = middle;
    let best = null, least = Infinity, reach = Infinity;
    for (const k of patch) { // thousands of times for a dragon: without a list for each. a: a corner; one, two: the sides that begin there; p = ray x two, q = a x one
        const i = index[k] * 3, j = index[k + 1] * 3, l = index[k + 2] * 3, ax = positions[i] - mx, ay = positions[i + 1] - my, az = positions[i + 2] - mz;
        const ox = positions[j] - mx - ax, oy = positions[j + 1] - my - ay, oz = positions[j + 2] - mz - az, tx = positions[l] - mx - ax, ty = positions[l + 1] - my - ay, tz = positions[l + 2] - mz - az;
        const px = ry * tz - rz * ty, py = rz * tx - rx * tz, pz = rx * ty - ry * tx, whole = ox * px + oy * py + oz * pz;
        if (Math.abs(whole) < 1e-14) continue;
        const qx = ay * oz - az * oy, qy = az * ox - ax * oz, qz = ax * oy - ay * ox, far = -(tx * qx + ty * qy + tz * qz) / whole;
        if (far <= 0.3) continue; // behind the eye
        const u = -(ax * px + ay * py + az * pz) / whole, v = -(rx * qx + ry * qy + rz * qz) / whole, outside = Math.max(0, -u, -v, u + v - 1), miss = outside * 9 + Math.abs(far - LIDS) * (outside ? 1 : 0.2);
        if (!outside) reach = Math.min(reach, far);
        if (miss < least) { least = miss; best = [k, u, v]; }
    }
    if (!best) return { mixed: [[index[patch[0]], 1]], far: reach };
    const [k, u, v] = best, shares = [1 - u - v, u, v].map((share) => Math.min(1, Math.max(0, share))), all = shares[0] + shares[1] + shares[2];
    return { mixed: shares.map((share, n) => [index[k + n], share / all]), far: reach };
}

/**
 * The lids of both eyes. surface: of surfaceOf(), eye: of eyeOf()
 * -> { gone: places of triangles in its index that are not drawn any more, at: points, out: normals, uvs, lid: how much each belongs to a lid (0: on the rim, where the skin of its face goes on), from: [[point of the net, its share], ...] for each, corners, tones: two places in its painting that its lids have their colours from, over and under the eye }
 */
export function lidsOf(surface, eye) {
    const hole = holeOf(surface, eye);
    if (!hole) return null;
    const { patch, rim } = hole, { positions, normals, uvs, index, ends, pieces } = surface, points = pieces.length / 2, half = ends[0] / 2;
    const at = [], out = [], uv = [], lid = [], from = [], { turns, corners } = shellOf(SHELL, ROUND), of = (list, i, size) => [...list.subarray(i * size, i * size + size)];
    const add = (place, faces, spot, much, mixed) => { at.push(place); out.push(faces); uv.push(...spot); lid.push(much); from.push(mixed); return at.length - 1; };
    for (const [turn, round] of turns) {
        const way = wayOf(turn, round), { mixed } = skinAt(surface, eye, patch, way), faces = facesOf(eye, way), outer = turn === SHELL.at(-1) ? 0.5 : 0;
        add(pointOf(eye, way, LIDS), unit(sum([faces, 1 - outer], ...mixed.map(([i, share]) => [of(normals, i, 3), share * outer]))), of(uvs, mixed[0][0], 2), 1, mixed);
    }
    const last = at.length - ROUND, turnOf = (i) => { const off = of(positions, i, 3).map((value, k) => value - eye.middle[k]), [, up, aside] = eye.axes.map((axis, k) => dot(off, axis) / eye.form[k]); return Math.atan2(aside, up); };
    const steps = rim.map(([a]) => turnOf(a)), wide = (Math.PI * 2) / ROUND, near = (turn, to) => turn - Math.round((turn - to) / (Math.PI * 2)) * Math.PI * 2, start = Math.round(steps[0] / wide);
    for (let i = 1; i < steps.length; i++) steps[i] = near(steps[i], steps[i - 1]);
    steps.push(steps[0] + Math.PI * 2);
    for (let i = 1; i < steps.length; i++) steps[i] = Math.min(steps.at(-1), Math.max(steps[i], steps[i - 1])); // where the rim runs back a little the ring waits
    const skin = (i) => add(of(positions, i, 3), of(normals, i, 3), of(uvs, i, 2), 0, [[i, 1]]), shell = (j, i) => { // i: where its skin is taken from
        const k = last + ((((start + j) % ROUND) + ROUND) % ROUND); return add(at[k], out[k], of(uvs, i, 2), 1, from[k]); };
    for (let i = 0, j = 0; i < rim.length || j < ROUND;) { // from the rim of the hole to the outermost ring, all round
        const [a, b, inner] = rim[i % rim.length];
        if (j === ROUND || (i < rim.length && Math.abs(steps[i + 1] - (start + j) * wide) <= Math.abs(steps[i] - (start + j + 1) * wide))) { corners.push(skin(a), skin(b), shell(j, inner)); i++; } else { corners.push(skin(a), shell(j + 1, inner), shell(j, inner)); j++; }
    }
    const spot = (up) => sum([eye.at, 1], [eye.axes[1], up * NEXT * eye.half], [eye.axes[0], -0.3 * eye.half]), nearest = (to) => rim.reduce((best, [i]) => (Math.hypot(...of(positions, i, 3).map((value, k) => value - to[k])) < Math.hypot(...of(positions, best, 3).map((value, k) => value - to[k])) ? i : best), rim[0][0]);
    return {
        left: hole.left, gone: new Set(patch.flatMap((k) => [k, k + half])), at: [...at, ...at.map(mirrored)], out: [...out, ...out.map(mirrored)], uvs: [...uv, ...uv], lid: [...lid, ...lid], from: [...from, ...from.map((mixed) => mixed.map(([i, share]) => [i + points, share]))],
        corners: [...corners, ...turned(corners, at.length)], tones: [1, -1].flatMap((way) => of(uvs, nearest(spot(way)), 2)),
    };
}
