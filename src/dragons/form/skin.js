// Where on the skin of a 3D form something can grow: a way from inside it meets its surface at one place. Pure.
import { PIECE } from './rig.js';

const known = new WeakMap(); // of one surface it is worked out once, for all dragons of the kind

/** surface: of surfaceOf() -> { hit, last, spots } of its left half, z >= 0 */
export function skinOf(surface) {
    if (!known.has(surface)) known.set(surface, made(surface));
    return known.get(surface);
}

function made({ positions, normals, uvs, pieces, rough, index, ends }) {
    const half = positions.length / 6, corners = [];
    for (let i = 0; i < ends[0]; i += 3) {
        const [a, b, c] = [index[i], index[i + 1], index[i + 2]];
        if (a < half && b < half && c < half && [a, b, c].every((one) => pieces[one] === PIECE.body && rough[one] >= 0 && rough[one] < 1.5)) corners.push(a, b, c);
    }
    const about = new Float32Array((corners.length / 3) * 4); // the middle of each triangle and how far its corners are from there: most are passed by with one look
    for (let i = 0; i < corners.length; i += 3) {
        const three = [0, 1, 2].map((k) => positions.subarray(corners[i + k] * 3, corners[i + k] * 3 + 3)), middle = [0, 1, 2].map((k) => (three[0][k] + three[1][k] + three[2][k]) / 3);
        about.set([...middle, Math.max(...three.map((one) => Math.hypot(one[0] - middle[0], one[1] - middle[1], one[2] - middle[2])))], (i / 3) * 4);
    }
    const asked = new Map(), once = (key, answer) => { if (!asked.has(key)) asked.set(key, answer()); return asked.get(key); }; // the next dragon of the kind asks the same
    const mixed = (list, size, [a, b, c], [u, v, w]) => Array.from({ length: size }, (_, k) => list[a * size + k] * u + list[b * size + k] * v + list[c * size + k] * w);
    /** three: a triangle, share: how near to each of its corners -> { at, out, uv, seat: the nearest corner } */
    function spot(three, share) {
        const out = mixed(normals, 3, three, share), long = Math.hypot(...out) || 1;
        return { at: mixed(positions, 3, three, share), out: out.map((value) => value / long), uv: mixed(uvs, 2, three, share), seat: three[share.indexOf(Math.max(...share))] };
    }
    /** The nearest place of its skin on a way from inside it that is no farther than `most`, or the farthest one of these, or null. */
    function met([x, y, z], [p, q, r], most, farthest) {
        let near = farthest ? 0 : most, best = null;
        for (let i = 0; i < corners.length; i += 3) {
            const n0 = (i / 3) * 4, r0 = about[n0 + 3], d0 = about[n0] - x, d1 = about[n0 + 1] - y, d2 = about[n0 + 2] - z, there = d0 * p + d1 * q + d2 * r;
            if (there < -r0 || there > most + r0 || d0 * d0 + d1 * d1 + d2 * d2 - there * there > r0 * r0 * 1.001) continue;
            const a = corners[i] * 3, b = corners[i + 1] * 3, c = corners[i + 2] * 3, ax = positions[a], ay = positions[a + 1], az = positions[a + 2];
            const e = positions[b] - ax, f = positions[b + 1] - ay, g = positions[b + 2] - az, k = positions[c] - ax, l = positions[c + 1] - ay, m = positions[c + 2] - az;
            const s = q * m - r * l, t = r * k - p * m, u = p * l - q * k, flat = e * s + f * t + g * u;
            if (Math.abs(flat) < 1e-12) continue;
            const h = x - ax, n = y - ay, o = z - az, v = (h * s + n * t + o * u) / flat;
            if (v < -1e-4 || v > 1.0001) continue;
            const d = n * g - o * f, w = o * e - h * g, j = h * f - n * e, end = (p * d + q * w + r * j) / flat;
            if (end < -1e-4 || v + end > 1.0001) continue;
            const far = (k * d + l * w + m * j) / flat;
            if (far > 1e-4 && far < most && (farthest ? far > near : far < near)) { near = far; best = [i, v, end]; }
        }
        return best && spot([corners[best[0]], corners[best[0] + 1], corners[best[0] + 2]], [1 - best[1] - best[2], best[1], best[2]]);
    }
    return {
        hit: (from, way, most) => once(`${from} ${way} ${most}`, () => met(from, way, most, false)),
        last: (from, way, most) => once(`${from} ${way} ${most} last`, () => met(from, way, most, true)),
        /** Places all over it, none nearer to another than `apart`. name: of this choice, on: (corner of the net) -> whether it lies there, fits: (spot) -> whether it counts, chance: () -> 0..1 */
        spots: (name, apart, on, fits, chance) => once(name, () => {
            const found = [];
            for (let i = 0; i < corners.length; i += 3) {
                if (!on(corners[i])) continue;
                const three = [corners[i], corners[i + 1], corners[i + 2]], [a, b, c] = three.map((one) => positions.subarray(one * 3, one * 3 + 3));
                const large = Math.hypot((b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2;
                for (let tries = Math.ceil((large / apart ** 2) * 6); tries > 0; tries--) {
                    let u = chance(), v = chance();
                    if (u + v > 1) { u = 1 - u; v = 1 - v; }
                    const one = spot(three, [1 - u - v, u, v]);
                    if (fits(one) && found.every(({ at }) => Math.hypot(at[0] - one.at[0], at[1] - one.at[1], at[2] - one.at[2]) >= apart)) found.push(one);
                }
            }
            return found;
        }),
    };
}
