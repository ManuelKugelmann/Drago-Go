// Bends a map whose rules are made for squares, so that it is not seen that they are: every corner of its net is pushed aside a little and
// drawn back by its neighbours, in small steps and in wide swings. What lies side by side stays side by side. Pure.

const SWINGS = [{ apart: 1.7, far: 0.42 }, { apart: 5, far: 2 }]; // tiles between two knots, and how far a knot is pushed at most
const ENDS = 4; // tiles past the rim of the map: there it lies straight again
const TURNS = 16; // tries to find the way back
const CORNERS = 4; // of a net on a tile's side, for which the answers are kept

const mixed = (seed, i, j, n) => { const t = Math.sin(i * 127.1 + j * 311.7 + n * 74.7 + seed * 0.618) * 43758.5453; return (t - Math.floor(t)) * 2 - 1; };
// a smooth line through four knots, which it only comes near to (a B-spline): how much each of them counts, t: 0..1 between the middle two
const pulls = (t) => { const s = 1 - t; return [s * s * s / 6, (4 - 6 * t * t + 3 * t * t * t) / 6, (4 - 6 * s * s + 3 * s * s * s) / 6, t * t * t / 6]; };

/** A number for a name, the same one every time. */
export const seedOf = (name) => [...String(name)].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 9973, 7);

/**
 * width, height: of the map, tiles; seed: which bend. -> {
 *   to(x, z)    where a point of the map is drawn: [x, z]
 *   from(x, z)  which point of the map is drawn there: [x, z]
 * }
 */
export function bendOf({ width, height }, seed, swings = SWINGS) {
    const known = new Map();
    function knot(n, i, j) {
        const key = (n * 1000 + i + 500) * 1000 + j + 500;
        if (!known.has(key)) known.set(key, [mixed(seed, i, j, 2 * n + 1) * swings[n].far, mixed(seed, i, j, 2 * n + 2) * swings[n].far]);
        return known.get(key);
    }
    const left = (x, z) => { // 1 on the map, 0 far from it
        const past = Math.max(0, -x, x - width, -z, z - height), t = Math.max(0, 1 - past / ENDS);
        return t * t * (3 - 2 * t);
    };
    function push(x, z) {
        const much = left(x, z), sum = [0, 0];
        if (!much) return sum;
        swings.forEach(({ apart }, n) => {
            const i = Math.floor(x / apart), j = Math.floor(z / apart), across = pulls(x / apart - i), down = pulls(z / apart - j);
            for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) { const by = knot(n, i + a - 1, j + b - 1), counts = across[a] * down[b] * much; sum[0] += by[0] * counts; sum[1] += by[1] * counts; }
        });
        return sum;
    }
    const bent = (x, z) => { const [dx, dz] = push(x, z); return [x + dx, z + dz]; };
    const asked = new Map(); // the corners of a net are asked for again and again
    const to = (x, z) => {
        const i = (x + 500) * CORNERS, j = (z + 500) * CORNERS;
        if (!Number.isInteger(i) || !Number.isInteger(j)) return bent(x, z);
        const key = i * 10000 + j;
        if (!asked.has(key)) asked.set(key, bent(x, z));
        return asked.get(key);
    };
    return {
        to,
        from(x, z) {
            let at = [x, z];
            for (let n = 0; n < TURNS; n++) { const [dx, dz] = push(...at); at = [x - dx, z - dz]; }
            return at;
        },
    };
}

/** A net of triangles ([x, y, z, …]) bent with it. */
export function bentNet(mesh, { to }) {
    const positions = [...mesh.positions];
    for (let i = 0; i < positions.length; i += 3) [positions[i], positions[i + 2]] = to(positions[i], positions[i + 2]);
    return { ...mesh, positions };
}
