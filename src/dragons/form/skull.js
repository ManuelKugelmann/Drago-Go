// The back of the head of a dragon as a 3D form. Seen from behind the workshop's heads have corners where the cheeks are broadest, and sit on their necks like a ball on a stick.
// So the skin behind the eyes is evened out when age, build and the seat of its eyes have pushed it about: a round skull that runs down into the nape. The face stays as it is. Pure.
import { PIECE } from './rig.js';

const ROUNDS = 26, IN = 0.6, OUT = -0.612; // each round goes in towards its neighbours and nearly as far out again: corners go, the size of the head stays
const HEAD = [0.02, 0.5]; // how much of a point the bones of head and upper neck hold: from there on, all of it
const BEHIND = [0.012, 0.085]; // heights behind its eye: from there on, and from there wholly
const CLEAR = [1.75, 3]; // halves of an eye: as near to one it stays as it is, or its lids would be cut in; from there on it may go wholly
const MOUTH = 3; // so many points round the edge of its mouth stay, too
const FACES = 2; // so often the way its skin looks is mixed with that of its neighbours: the net is coarse, its triangles would be seen
const REACH = 0.03; // heights: what grows on a head goes along with the skin so near to its root
const SKIN = 1.5; // rougher is what lies in its mouth

const eased = ([from, to], value) => { const t = Math.min(1, Math.max(0, (value - from) / (to - from))); return t * t * (3 - 2 * t); };
const known = new WeakMap(); // of one surface it is worked out once, for all dragons of the kind

/**
 * The skin of its head and neck as one net, without the seams of its painting.
 * -> { name: the corner of each point of the surface, -1: none, count, corners: three for a triangle, from, to, pull: the neighbours of each corner and how much each counts, much: 0..1 how far it may go }
 */
function skinOf({ positions, weights, bones, pieces, rough, index, ends }, order, { at: eye, half }) {
    const name = new Int32Array(pieces.length).fill(-1), places = new Map(), at = [], held = [];
    for (let i = 0; i < pieces.length; i++) {
        if (pieces[i] !== PIECE.body || rough[i] < 0 || rough[i] > SKIN) continue;
        let share = 0;
        for (let k = i * 4; k < i * 4 + 4; k++) if (bones[k] === order.head || bones[k] === order.jaw || bones[k] === order.neck2) share += weights[k];
        if (!share) continue;
        const x = positions[i * 3], y = positions[i * 3 + 1], z = positions[i * 3 + 2], key = `${Math.round(x * 1e5)} ${Math.round(y * 1e5)} ${Math.round(z * 1e5)}`;
        if (!places.has(key)) { places.set(key, at.length); at.push([x, y, z]); held.push(share); }
        name[i] = places.get(key);
    }
    const corners = [], sides = new Map();
    for (let k = 0; k < ends[0]; k += 3) {
        const three = [name[index[k]], name[index[k + 1]], name[index[k + 2]]];
        if (three.includes(-1) || new Set(three).size < 3) continue;
        corners.push(...three);
        three.forEach((a, n) => { // the angle over an edge says how much its ends have to do with each other
            const b = three[(n + 1) % 3], over = at[three[(n + 2) % 3]], u = at[a].map((value, i) => value - over[i]), v = at[b].map((value, i) => value - over[i]);
            const across = Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]), key = a < b ? a * 65536 + b : b * 65536 + a, side = sides.get(key) ?? { much: 0, times: 0 };
            side.much += Math.min(5, Math.max(0.05, (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / Math.max(across, 1e-9)));
            side.times += 1;
            sides.set(key, side);
        });
    }
    const from = [], to = [], pull = [], sums = new Float64Array(at.length), ring = new Uint8Array(at.length).fill(MOUTH);
    for (const [key, { much, times }] of sides) {
        const a = Math.floor(key / 65536), b = key % 65536;
        from.push(a, b); to.push(b, a); pull.push(much, much);
        sums[a] += much; sums[b] += much;
        if (times === 1) ring[a] = ring[b] = 0;
    }
    from.forEach((a, i) => { pull[i] /= sums[a]; });
    for (let n = 1; n < MOUTH; n++) from.forEach((a, i) => { if (ring[a] === n - 1 && ring[to[i]] > n) ring[to[i]] = n; });
    const much = Float64Array.from(at, ([x, y, z], i) => (sums[i] ? eased(HEAD, held[i]) * (ring[i] / MOUTH) * eased(BEHIND, eye[0] - x) * eased(CLEAR, Math.hypot(x - eye[0], y - eye[1], Math.abs(z) - eye[2]) / half) : 0));
    return { name, count: at.length, corners, from, to, pull, much };
}

/** The way every corner looks, of the triangles round it, then mixed with those beside it. */
function facesOf({ count, corners, from, to, pull }, at) {
    let out = new Float64Array(count * 3);
    const whole = () => { for (let i = 0; i < out.length; i += 3) { const long = Math.hypot(out[i], out[i + 1], out[i + 2]) || 1; out[i] /= long; out[i + 1] /= long; out[i + 2] /= long; } };
    for (let k = 0; k < corners.length; k += 3) {
        const a = corners[k] * 3, b = corners[k + 1] * 3, c = corners[k + 2] * 3, ux = at[b] - at[a], uy = at[b + 1] - at[a + 1], uz = at[b + 2] - at[a + 2], vx = at[c] - at[a], vy = at[c + 1] - at[a + 1], vz = at[c + 2] - at[a + 2];
        const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
        for (const one of [a, b, c]) { out[one] += x; out[one + 1] += y; out[one + 2] += z; }
    }
    whole();
    for (let round = 0; round < FACES; round++) {
        const mixed = out.slice();
        for (let i = 0; i < from.length; i++) for (let k = 0; k < 3; k++) mixed[from[i] * 3 + k] += out[to[i] * 3 + k] * pull[i];
        out = mixed;
        whole();
    }
    return out;
}

/**
 * surface: of surfaceOf(), positions: where its points lie by now, changed in place, order: { key of a bone: its number }, eye: { at: where the left one was made, half }, faces: how its points look by now
 * -> { normals: those of the surface, new ones where it was evened, along: ([x, y, z]) -> how far the skin near this place has gone: what is rooted there goes with it }
 */
export function evened(surface, positions, order, eye, faces = surface.normals) {
    if (!known.has(surface)) known.set(surface, skinOf(surface, order, eye));
    const net = known.get(surface), { name, count, from, to, pull, much } = net, at = new Float64Array(count * 3), normals = faces.slice();
    for (let i = 0; i < name.length; i++) if (name[i] >= 0) for (let k = 0; k < 3; k++) at[name[i] * 3 + k] = positions[i * 3 + k];
    const old = at.slice(), way = new Float64Array(count * 3);
    for (let round = 0; round < ROUNDS * 2; round++) {
        way.fill(0);
        for (let i = 0; i < from.length; i++) { const a = from[i] * 3, b = to[i] * 3, share = pull[i]; way[a] += (at[b] - at[a]) * share; way[a + 1] += (at[b + 1] - at[a + 1]) * share; way[a + 2] += (at[b + 2] - at[a + 2]) * share; }
        const step = round % 2 ? OUT : IN;
        for (let i = 0; i < count; i++) { const go = step * much[i]; for (let k = 0; k < 3; k++) at[i * 3 + k] += way[i * 3 + k] * go; }
    }
    const now = facesOf(net, at);
    for (let i = 0; i < name.length; i++) {
        const one = name[i], share = one < 0 ? 0 : Math.min(1, much[one] * 2);
        if (!share) continue;
        const looks = [0, 1, 2].map((k) => normals[i * 3 + k] * (1 - share) + now[one * 3 + k] * share), long = Math.hypot(...looks) || 1;
        for (let k = 0; k < 3; k++) { positions[i * 3 + k] = at[one * 3 + k]; normals[i * 3 + k] = looks[k] / long; }
    }
    const asked = new Map(); // many points of a horn have one root
    return { normals, along: ([x, y, z]) => {
        const key = `${x.toFixed(4)} ${y.toFixed(4)} ${z.toFixed(4)}`, gone = [0, 0, 0];
        if (asked.has(key)) return asked.get(key);
        let all = 0;
        for (let i = 0; i < count; i++) {
            const dx = old[i * 3] - x, dy = old[i * 3 + 1] - y, dz = old[i * 3 + 2] - z, near = Math.exp(-(dx * dx + dy * dy + dz * dz) / (REACH * REACH));
            all += near;
            for (let k = 0; k < 3; k++) gone[k] += near * (at[i * 3 + k] - old[i * 3 + k]);
        }
        const went = all > 1e-6 ? gone.map((value) => value / all) : gone;
        asked.set(key, went);
        return went;
    } };
}
