// Lays two rulers on a net so that on all of it they grow as evenly as they can, one along a way given there, the other across it (laid.js). Pure.

const ROUNDS = 60, DONE = 1e-7, TOP = 4; // of the solver; how firmly the middle of the back is the beginning of what is measured across
const key = (x, y, z) => `${Math.round(x * 2e4)} ${Math.round(y * 2e4)} ${Math.round(z * 2e4)}`;

/**
 * net: { positions, normals, corners: of its triangles, half: how many points }
 * first: four numbers for each point, ways: six, from: 0 or 1, the first or the second half of these: about where it lies, and the way along there; firm: how firmly it stays there; much: (i) -> how much it counts, kind: (i) -> what belongs together,
 * turned: (kind) -> across is measured the other way round, from -pi to pi, and is cut open where these meet; top: (i) -> whether it lies where across begins
 * -> two for each point
 */
export function evenly({ positions, normals, corners, half }, { first, ways, from, firm, much, kind, turned, top }) {
    const known = new Map(), one = new Int32Array(half); // a point that stands in the painting twice is one here
    for (let i = 0; i < half; i++) { const name = key(positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]); if (!known.has(name)) known.set(name, known.size); one[i] = known.get(name); }
    const size = known.size, start = [new Float64Array(size), new Float64Array(size)], goal = [new Float64Array(size), new Float64Array(size)], hold = [new Float64Array(size), new Float64Array(size)], triangles = [];
    for (let i = 0; i < half; i++) for (const n of [0, 1]) start[n][one[i]] = first[i * 4 + from * 2 + n];
    let all = 0;
    for (let i = 0; i < corners.length; i += 3) {
        const [a, b, c] = [corners[i], corners[i + 1], corners[i + 2]], A = a * 3, B = b * 3, C = c * 3, own = kind(a);
        const e0 = positions[B] - positions[A], e1 = positions[B + 1] - positions[A + 1], e2 = positions[B + 2] - positions[A + 2], f0 = positions[C] - positions[A], f1 = positions[C + 1] - positions[A + 1], f2 = positions[C + 2] - positions[A + 2];
        let n0 = e1 * f2 - e2 * f1, n1 = e2 * f0 - e0 * f2, n2 = e0 * f1 - e1 * f0;
        const area2 = Math.hypot(n0, n1, n2), outwards = n0 * normals[A] + n1 * normals[A + 1] + n2 * normals[A + 2] < 0 ? -1 : 1, across = turned(own) ? -1 : 1, values = [a, b, c].map((k) => first[k * 4 + from * 2 + 1]);
        if (area2 < 1e-9 || kind(b) !== own || kind(c) !== own) continue;
        n0 /= area2; n1 /= area2; n2 /= area2;
        let w0 = 0, w1 = 0, w2 = 0;
        for (const k of [a, b, c]) { w0 += ways[k * 6 + from * 3]; w1 += ways[k * 6 + from * 3 + 1]; w2 += ways[k * 6 + from * 3 + 2]; }
        const deep = w0 * n0 + w1 * n1 + w2 * n2; w0 -= n0 * deep; w1 -= n1 * deep; w2 -= n2 * deep;
        const long = Math.hypot(w0, w1, w2);
        if (long < 0.3) continue; // it faces along the way, there is none on it
        w0 /= long; w1 /= long; w2 /= long;
        const s = outwards * across, g = [[w0, w1, w2], [s * (w1 * n2 - w2 * n1), s * (w2 * n0 - w0 * n2), s * (w0 * n1 - w1 * n0)]];
        // how the slope on this triangle comes from the values at its corners
        const slope = [[b, c], [c, a], [a, b]].map(([p, q]) => { const x = positions[q * 3] - positions[p * 3], y = positions[q * 3 + 1] - positions[p * 3 + 1], z = positions[q * 3 + 2] - positions[p * 3 + 2]; return [(n1 * z - n2 * y) / area2, (n2 * x - n0 * z) / area2, (n0 * y - n1 * x) / area2]; });
        const weight = (area2 / 2) * Math.min(1, (much(a) + much(b) + much(c)) / 3), three = [one[a], one[b], one[c]], cut = across < 0 && Math.max(...values) - Math.min(...values) > 2.5 * Math.sqrt(area2) + 0.03, pull = (p, q) => weight * (slope[p][0] * slope[q][0] + slope[p][1] * slope[q][1] + slope[p][2] * slope[q][2]);
        triangles.push([...three, pull(0, 0), pull(1, 1), pull(2, 2), pull(0, 1), pull(1, 2), pull(2, 0), cut]);
        all += weight;
        for (const n of [0, 1]) if (!n || !cut) three.forEach((k, j) => { goal[n][k] += weight * (slope[j][0] * g[n][0] + slope[j][1] * g[n][1] + slope[j][2] * g[n][2]); });
    }
    const mean = triangles.length ? triangles.reduce((sum, one) => sum + one[3] + one[4] + one[5], 0) / size : 1;
    for (let i = 0; i < half; i++) for (const n of [0, 1]) hold[n][one[i]] = Math.max(hold[n][one[i]], mean * (n && top(i) ? TOP : firm * firm));
    for (const n of [0, 1]) for (let i = 0; i < size; i++) goal[n][i] += hold[n][i] * start[n][i];
    for (let i = 0; i < half; i++) if (top(i)) { goal[1][one[i]] -= hold[1][one[i]] * start[1][one[i]]; start[1][one[i]] = 0; }
    const flat = Float64Array.from(triangles.flat()), found = [0, 1].map((n) => solved(flat, triangles.length, hold[n], goal[n], start[n], n === 1)), out = new Float32Array(half * 2);
    for (let i = 0; i < half; i++) { out[i * 2] = found[0][one[i]]; out[i * 2 + 1] = found[1][one[i]]; }
    return out;
}

/** The values that fit best, by conjugate gradients. */
function solved(flat, count, hold, goal, value, cuts) {
    const size = value.length, made = new Float64Array(size), inverse = Float64Array.from(hold), rest = new Float64Array(size), way = new Float64Array(size), next = new Float64Array(size);
    for (let i = 0; i < count * 10; i += 10) if (!cuts || !flat[i + 9]) for (let k = 0; k < 3; k++) inverse[flat[i + k]] += flat[i + 3 + k];
    const times = (from, into) => {
        for (let i = 0; i < size; i++) into[i] = hold[i] * from[i];
        for (let i = 0; i < count * 10; i += 10) {
            if (cuts && flat[i + 9]) continue;
            const a = flat[i], b = flat[i + 1], c = flat[i + 2], x = from[a], y = from[b], z = from[c];
            into[a] += flat[i + 3] * x + flat[i + 6] * y + flat[i + 8] * z;
            into[b] += flat[i + 6] * x + flat[i + 4] * y + flat[i + 7] * z;
            into[c] += flat[i + 8] * x + flat[i + 7] * y + flat[i + 5] * z;
        }
    };
    times(value, made);
    let was = 0;
    for (let i = 0; i < size; i++) { rest[i] = goal[i] - made[i]; way[i] = rest[i] / inverse[i]; was += rest[i] * way[i]; }
    const begun = was;
    for (let round = 0; round < ROUNDS && was > begun * DONE; round++) {
        times(way, next);
        let much = 0, now = 0;
        for (let i = 0; i < size; i++) much += way[i] * next[i];
        much = was / much;
        for (let i = 0; i < size; i++) { value[i] += much * way[i]; rest[i] -= much * next[i]; now += (rest[i] * rest[i]) / inverse[i]; }
        for (let i = 0; i < size; i++) way[i] = rest[i] / inverse[i] + (now / was) * way[i];
        was = now;
    }
    return value;
}
