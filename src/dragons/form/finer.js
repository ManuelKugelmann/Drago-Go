// A net that is finer where it bends most, so an elbow, a heel or the end of a tail has no corners in its outline. Done once for a dragon when it is made. Pure.

/** An edge is parted when its ends look so far apart (the cosine between them) and it is so long, heights. */
const BENDS = 0.94, LEAST = 0.014;

/**
 * net: { positions, normals, weights, held, index, ... }: flat lists, four bones for each point; more: other lists that belong to it: { name: [values, size] }; bends: (point) -> whether its surroundings may be parted
 * -> the same lists, longer: new points stand at the end and lie on the curve between two others
 */
export function finer({ positions, normals, weights, held, index }, more, bends) {
    const count = positions.length / 3, parted = new Map(), pairs = [], corners = [];
    /** The point in the middle of an edge, or -1: it stays whole. The same for all triangles on it. */
    function middle(a, b) {
        const key = a < b ? a * 65536 + b : b * 65536 + a, known = parted.get(key);
        if (known !== undefined) return known;
        let at = -1;
        if (bends(a) && bends(b) && normals[a * 3] * normals[b * 3] + normals[a * 3 + 1] * normals[b * 3 + 1] + normals[a * 3 + 2] * normals[b * 3 + 2] < BENDS) {
            const long = Math.hypot(positions[a * 3] - positions[b * 3], positions[a * 3 + 1] - positions[b * 3 + 1], positions[a * 3 + 2] - positions[b * 3 + 2]);
            if (long > LEAST) { at = count + pairs.length; pairs.push([a, b]); }
        }
        parted.set(key, at);
        return at;
    }
    for (let i = 0; i < index.length; i += 3) {
        const three = [index[i], index[i + 1], index[i + 2]], halves = three.map((one, k) => middle(one, three[(k + 1) % 3])), many = halves.filter((one) => one >= 0).length;
        if (!many) { corners.push(...three); continue; }
        if (many === 3) { corners.push(three[0], halves[0], halves[2], halves[0], three[1], halves[1], halves[2], halves[1], three[2], ...halves); continue; }
        const k = many === 1 ? halves.findIndex((one) => one >= 0) : (halves.findIndex((one) => one < 0) + 1) % 3, [a, b, c] = [0, 1, 2].map((n) => three[(k + n) % 3]), [first, second] = [halves[k], halves[(k + 1) % 3]]; // the first edge that is parted goes from a to b
        if (many === 1) corners.push(a, first, c, first, b, c); else corners.push(first, b, second, a, first, second, a, second, c);
    }
    const all = count + pairs.length, longer = (values, size) => { const out = new values.constructor(all * size); out.set(values); return out; }, out = { positions: longer(positions, 3), normals: longer(normals, 3), weights: longer(weights, 4), held: longer(held, 4), index: Uint16Array.from(corners), more: {} };
    for (const [name, [values, size]] of Object.entries(more)) {
        const own = out.more[name] = longer(values, size);
        pairs.forEach(([a, b], i) => { for (let k = 0; k < size; k++) own[(count + i) * size + k] = (values[a * size + k] + values[b * size + k]) / 2; });
    }
    pairs.forEach(([a, b], i) => {
        const at = (count + i) * 3, way = [0, 1, 2].map((k) => positions[b * 3 + k] - positions[a * 3 + k]), rise = (point) => way[0] * normals[point * 3] + way[1] * normals[point * 3 + 1] + way[2] * normals[point * 3 + 2], from = rise(a), to = -rise(b), out3 = [0, 1, 2].map((k) => normals[a * 3 + k] + normals[b * 3 + k]), size = Math.hypot(...out3) || 1;
        for (let k = 0; k < 3; k++) {
            out.positions[at + k] = (positions[a * 3 + k] + positions[b * 3 + k]) / 2 - (from * normals[a * 3 + k] + to * normals[b * 3 + k]) / 8;
            out.normals[at + k] = out3[k] / size;
        }
        const pulls = new Map();
        for (const point of [a, b]) for (let k = point * 4; k < point * 4 + 4; k++) if (weights[k]) pulls.set(held[k], (pulls.get(held[k]) ?? 0) + weights[k]);
        const most = [...pulls].sort(([p, x], [q, y]) => y - x || p - q).slice(0, 4), sum = most.reduce((total, [, weight]) => total + weight, 0);
        most.forEach(([bone, weight], k) => { out.held[(count + i) * 4 + k] = bone; out.weights[(count + i) * 4 + k] = weight / sum; });
    });
    return out;
}
