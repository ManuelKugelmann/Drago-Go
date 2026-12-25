// A body out of a picture: what is painted is blown up like a cushion, thick in the middle and thin at its edge, the same picture in front and behind. Pure.

const CELLS = 18, FULL = 0.94; // a side of its net; how round it gets: 1 is as deep as it is wide

/** How far every node of the net lies inside the shape, in shares of the picture. covers(u, v) -> whether the picture has something there; u to the right, v up, both 0 to 1 */
export function depthsOf(covers, cells = CELLS) {
    const side = cells + 1, fine = 4, wide = cells * fine + 1, far = new Float32Array(wide * wide);
    for (let i = 0; i < far.length; i++) far[i] = covers((i % wide) / (wide - 1), Math.floor(i / wide) / (wide - 1)) ? Infinity : 0;
    const at = (x, y) => (x < 0 || y < 0 || x >= wide || y >= wide ? 0 : far[y * wide + x]);
    // there and back again: every point asks its neighbours that were looked at already
    for (const way of [1, -1]) for (let k = 0; k < far.length; k++) {
        const i = way > 0 ? k : far.length - 1 - k, x = i % wide, y = Math.floor(i / wide);
        far[i] = Math.min(far[i], at(x - way, y) + 1, at(x, y - way) + 1, at(x - way, y - way) + Math.SQRT2, at(x + way, y - way) + Math.SQRT2);
    }
    return Float32Array.from({ length: side * side }, (_, i) => far[Math.floor(i / side) * fine * wide + (i % side) * fine] / (wide - 1));
}

/**
 * -> { positions, normals, uvs, indices }: 1 high and wide round its middle; x to the right, z up, the picture looks to -y.
 * The net is square; what is outside the shape lies flat in the middle and is cut away by the picture itself.
 */
export function puffed(covers, cells = CELLS) {
    const depths = depthsOf(covers, cells), side = cells + 1, thick = Math.max(...depths), positions = [], normals = [], uvs = [], indices = [];
    const high = (x, y) => { const d = Math.min(thick, depths[Math.min(cells, Math.max(0, y)) * side + Math.min(cells, Math.max(0, x))]); return FULL * Math.sqrt(Math.max(0, thick * thick - (thick - d) ** 2)); };
    for (const front of [1, -1]) {
        const first = positions.length / 3;
        for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) {
            const sx = ((high(x + 1, y) - high(x - 1, y)) * cells) / 2, sz = ((high(x, y + 1) - high(x, y - 1)) * cells) / 2, long = Math.hypot(sx, sz, 1);
            positions.push(x / cells - 0.5, -front * high(x, y), y / cells - 0.5);
            normals.push(-sx / long, -front / long, -sz / long);
            uvs.push(x / cells, y / cells);
        }
        for (let y = 0; y < cells; y++) for (let x = 0; x < cells; x++) {
            const corners = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]].map(([a, b]) => b * side + a);
            if (corners.every((one) => depths[one] === 0)) continue;
            const [a, b, c, d] = corners.map((one) => one + first);
            indices.push(...(front > 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c]));
        }
    }
    return { positions: new Float32Array(positions), normals: new Float32Array(normals), uvs: new Float32Array(uvs), indices };
}
