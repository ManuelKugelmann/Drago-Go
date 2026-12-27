// How a skin lies on the body of a dragon: for each point of its net how far along the spine it is and how far down from the back, and the same for its head or its nearest limb. Pure.
import { bonesOf, PIECE } from './rig.js';
import { evenly } from './evenly.js';

const SPINE = ['tail6', 'tail5', 'tail4', 'tail3', 'tail2', 'tail1', 'hip', 'chest', 'neck1', 'neck2', 'head'], LIMBS = ['fore', 'hind'], SKULL = ['head', 'jaw'], TRUNK = 0, HEAD = 3; // the lines: of the spine, of both limbs, of the head
const STEPS = 6, TAIL = 5; // pieces of a line between two bones; what hangs on one of the first bones, which are those of the tail, is not looked for on the neck, nor the other way round
const SOFT = 0.07, ENDS = 3; // heights; so many places at its ends: what lies beyond them goes on straight
const TAKES = [0.5, 0.85], BEGINS = [[0.04, 0.09], [0, 0.05]]; // how much of a point must hang on a limb: from here on it begins to be one, from there it is; so far down from its joint, too, heights: over the joint its rows would all meet in one point
const BELLY = [0.78, 0.86]; // of the way from its back to the middle of its belly: from here on it is belly
const FIRM = 0.03, OTHER = 0.02; // how firmly a point stays where the lines put it; how much counts what belongs to another line
const smooth = (t) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };

/** A round line through places -> numbers, eight for each place on it: x, y, z, its way there, how far from the first one, which place it comes after */
function lineOf(places) {
    const list = [], far = (a, b) => places[a].map((value, k) => 2 * value - places[b][k]);
    for (let i = 0; i < places.length - 1; i++) {
        const b = places[i], c = places[i + 1], a = places[i - 1] ?? far(i, i + 1), d = places[i + 2] ?? far(i + 1, i);
        for (let j = 0; j < STEPS + (i === places.length - 2 ? 1 : 0); j++) { const t = j / STEPS; list.push([...[0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)), i + t]); }
    }
    const line = new Float32Array(list.length * 8);
    let long = 0;
    list.forEach(([x, y, z, nth], i) => {
        const before = list[Math.max(0, i - 1)], next = list[Math.min(i + 1, list.length - 1)], way = [next[0] - before[0], next[1] - before[1], next[2] - before[2]], size = Math.hypot(...way);
        if (i) long += Math.hypot(x - before[0], y - before[1], z - before[2]);
        line.set([x, y, z, ...way.map((value) => value / size), long, nth], i * 8);
    });
    return line;
}

/** Where a point lies on a line, by all that is near of it, the nearest most, so it goes on evenly round a bend: into `out`: how far along, how far round from its upper side, that in radians, its way there. limb: its upper side is the outer one, and both sides of that are told apart */
function place(px, py, pz, line, from, to, limb, out) {
    const count = line.length / 8;
    let least = Infinity, all = 0, last = 0, far = 0, x = 0, y = 0, z = 0, a = 0, b = 0, c = 0, first = -1, end = -1;
    for (let i = 0; i < count; i++) {
        const k = i * 8;
        if (line[k + 7] < from || line[k + 7] > to) continue;
        if (first < 0) first = i;
        end = i;
        least = Math.min(least, (line[k] - px) ** 2 + (line[k + 1] - py) ** 2 + (line[k + 2] - pz) ** 2);
    }
    for (let i = first; i <= end; i++) {
        const k = i * 8, off = (least - (line[k] - px) ** 2 - (line[k + 1] - py) ** 2 - (line[k + 2] - pz) ** 2) / SOFT ** 2;
        if (off < -9) continue;
        const much = Math.exp(off);
        if (i < first + ENDS || i > end - ENDS) last += much;
        all += much; far += line[k + 6] * much;
        x += line[k] * much; y += line[k + 1] * much; z += line[k + 2] * much;
        a += line[k + 3] * much; b += line[k + 4] * much; c += line[k + 5] * much;
    }
    const size = Math.hypot(a, b, c); a /= size; b /= size; c /= size;
    x = px - x / all; y = py - y / all; z = pz - z / all;
    const beyond = x * a + y * b + z * c;
    x -= a * beyond; y -= b * beyond; z -= c * beyond;
    let u = -b, v = a, w = 0;
    if (limb) { u = -a * c; v = -b * c; w = 1 - c * c; }
    const wide = Math.hypot(x, y, z) || 1, turn = Math.acos(Math.min(1, Math.max(-1, (x * u + y * v + z * w) / (wide * (Math.hypot(u, v, w) || 1))))), side = limb && x * (v * c - w * b) + y * (w * a - u * c) + z * (u * b - v * a) < 0 ? -1 : 1;
    out[0] = far / all + (beyond * last) / all; out[1] = wide * turn * side; out[2] = turn; out[3] = a; out[4] = b; out[5] = c;
}

/** surface: of surfaceOf(), bones: of its rig, tail and lips: their tips, [x, y, z] -> { laid: four for each point: along the spine, down from the back, along its limb or its head, round that from outside or from its top; heights, limb: two for each, 0..1 how much it belongs to that and how much it is belly, head: how far along the spine that begins } */
export function laidOn({ positions, normals, weights, bones: held, pieces, rough, index, ends }, bones, { tail, lips }) {
    const list = bonesOf(bones);
    const count = positions.length / 3, half = count / 2, at = Object.fromEntries(list.map((bone) => [bone.key, bone.at])), nth = list.map(({ key }) => SPINE.indexOf(key) + 1), belongs = list.map(({ key }) => (SKULL.includes(key) ? HEAD : LIMBS.indexOf(key.slice(0, 4)) + 1));
    const skin = (i) => i < half && pieces[i] === PIECE.body && rough[i] >= 0 && rough[i] < 1.5, spine = lineOf([tail, ...SPINE.map((key) => at[key]), lips]), hip = spine[(SPINE.indexOf('hip') + 1) * STEPS * 8 + 6], neck = spine[SPINE.length * STEPS * 8 + 6];
    let behind = at.head[0];
    for (let i = 0; i < half; i++) if (skin(i) && belongs[held[i * 4]] === HEAD && weights[i * 4] > 0.5) behind = Math.min(behind, positions[i * 3]);
    const lines = [spine, ...LIMBS.map((limb) => lineOf([1, 2, 3, 4].map((joint) => at[`${limb}${joint}L`]))), lineOf([[behind, at.head[1] + (at.head[0] - behind) * 0.3, 0], [(behind + lips[0]) / 2, (at.head[1] + lips[1]) / 2, 0], lips])];
    const first = new Float32Array(half * 4), ways = new Float32Array(half * 6), which = new Uint8Array(half), share = new Float32Array(half), belly = new Float32Array(half), out = new Float32Array(6), much = [0, 0, 0, 0];
    for (let i = 0; i < half; i++) {
        const [x, y, z] = [positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]];
        let own = 0, most = 0;
        much.fill(0);
        for (let k = i * 4; k < i * 4 + 4; k++) { const bone = held[k]; much[belongs[bone]] += weights[k]; if (nth[bone] && weights[k] > most) { most = weights[k]; own = nth[bone]; } }
        const limb = much[1] > much[2] || (much[1] === much[2] && x > (at.hip[0] + at.chest[0]) / 2) ? 1 : 2, line = (which[i] = much[HEAD] > much[limb] ? HEAD : limb), rear = own && own <= TAIL;
        place(x, y, z, spine, rear ? 0 : TAIL - 1, rear ? TAIL + 3 : Infinity, false, out);
        first.set([out[0] - hip, out[1]], i * 4); ways.set(out.subarray(3), i * 6);
        belly[i] = smooth((out[2] / Math.PI - BELLY[0]) / (BELLY[1] - BELLY[0]));
        place(x, y, z, lines[line], 0, Infinity, line !== HEAD, out);
        first.set([out[0], out[1]], i * 4 + 2); ways.set(out.subarray(3), i * 6 + 3);
        share[i] = smooth((much[1] + much[2] + much[HEAD] - TAKES[0]) / (TAKES[1] - TAKES[0])) * (line === HEAD ? 1 : smooth((out[0] - BEGINS[line - 1][0]) / (BEGINS[line - 1][1] - BEGINS[line - 1][0])));
    }
    const corners = [];
    for (let i = 0; i < ends[0]; i += 3) if (skin(index[i]) && skin(index[i + 1]) && skin(index[i + 2])) corners.push(index[i], index[i + 1], index[i + 2]);
    const net = { positions, normals, corners, half }, laid = new Float32Array(count * 4), limb = new Float32Array(count * 2);
    [TRUNK, 1].forEach((other) => { // where the lines bend their rows crowd or gape: they are laid out evenly on all of the net
        const even = evenly(net, { first, ways, from: other, firm: FIRM, much: (i) => (other ? share[i] : 1 - share[i]) + OTHER, kind: (i) => (other ? which[i] : TRUNK), turned: (kind) => kind === 1 || kind === 2, top: (i) => positions[i * 3 + 2] < 1e-3 && first[i * 4 + other * 2 + 1] < 0.02 && (!other || which[i] === HEAD) });
        for (let i = 0; i < half; i++) for (const k of [i, i + half]) { laid[k * 4 + other * 2] = even[i * 2]; laid[k * 4 + other * 2 + 1] = even[i * 2 + 1]; }
    });
    for (let i = 0; i < half; i++) for (const k of [i, i + half]) { limb[k * 2] = share[i]; limb[k * 2 + 1] = belly[i]; }
    return { laid, limb, head: neck - hip };
}
