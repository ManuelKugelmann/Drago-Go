// How high the ground of a scene lies under a point, so that whatever stands there stands on it and does not float. Pure.
// The ground is given as triangles (a painting's body of relief.js, a hill of ground.js); what is steep in it is a wall, not ground.

const UP = 0.45; // a face whose upward share is smaller than this is a wall: nothing stands on it

/**
 * positions: x, y, z of triangles, three corners each. left, right, near, far: the piece of the world that is asked about (near and far
 * are z, far the smaller). step: how fine. most: higher or lower than this, from 0, is no ground to stand on (a trunk, a pit).
 * -> { heightAt(x, z): y of the ground there, or null where there is none }
 */
export function groundUnder(positions, { left, right, near, far, step = 0.25, most = 1.5 }) {
    const across = Math.max(1, Math.ceil((right - left) / step)), deep = Math.max(1, Math.ceil((near - far) / step));
    const heights = new Float32Array((across + 1) * (deep + 1)).fill(NaN);
    for (let i = 0; i + 8 < positions.length; i += 9) {
        const ax = positions[i], ay = positions[i + 1], az = positions[i + 2], bx = positions[i + 3], by = positions[i + 4], bz = positions[i + 5], cx = positions[i + 6], cy = positions[i + 7], cz = positions[i + 8];
        // seen from above it covers this much; and how much of it faces up
        const area = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz), nx = (by - ay) * (cz - az) - (bz - az) * (cy - ay), nz = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
        if (Math.abs(area) < 1e-9 || Math.abs(area) < UP * Math.hypot(nx, area, nz)) continue;
        const from = Math.max(0, Math.ceil((Math.min(ax, bx, cx) - left) / step)), to = Math.min(across, Math.floor((Math.max(ax, bx, cx) - left) / step));
        const first = Math.max(0, Math.ceil((Math.min(az, bz, cz) - far) / step)), last = Math.min(deep, Math.floor((Math.max(az, bz, cz) - far) / step));
        for (let row = first; row <= last; row++) for (let column = from; column <= to; column++) {
            const x = left + column * step, z = far + row * step;
            const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / area, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / area, w = 1 - u - v;
            if (u < -1e-6 || v < -1e-6 || w < -1e-6) continue;
            const y = u * ay + v * by + w * cy, knot = row * (across + 1) + column;
            if (Math.abs(y) <= most && !(heights[knot] >= y)) heights[knot] = y; // the uppermost ground counts
        }
    }
    // a knot the net left out (a seam, a face too steep) between knots that have ground lies as high as they do; a wall is wider than that
    const found = heights.slice();
    for (let row = 0; row <= deep; row++) for (let column = 0; column <= across; column++) {
        const knot = row * (across + 1) + column;
        if (found[knot] === found[knot]) continue;
        let sum = 0, count = 0;
        for (const [right1, down] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
            const y = column + right1 < 0 || column + right1 > across || row + down < 0 || row + down > deep ? NaN : found[knot + down * (across + 1) + right1];
            if (y === y) { sum += y; count++; }
        }
        if (count >= 3) heights[knot] = sum / count;
    }
    return {
        heightAt(x, z) {
            const c = (x - left) / step, r = (z - far) / step, column = Math.min(across - 1, Math.max(0, Math.floor(c))), row = Math.min(deep - 1, Math.max(0, Math.floor(r)));
            const a = Math.min(1, Math.max(0, c - column)), b = Math.min(1, Math.max(0, r - row));
            // between the four knots round it, as far as they have ground
            let sum = 0, weight = 0;
            for (const [right1, down, share] of [[0, 0, (1 - a) * (1 - b)], [1, 0, a * (1 - b)], [0, 1, (1 - a) * b], [1, 1, a * b]]) {
                const y = heights[(row + down) * (across + 1) + column + right1];
                if (y === y && share > 0) { sum += y * share; weight += share; }
            }
            return weight > 0.25 ? sum / weight : null;
        },
    };
}

/**
 * How far something can go from one spot towards another and still have ground under it: for a spot that was laid for a flat floor.
 * ground: of groundUnder; from, to: [x, y, z]; step: how fine. -> [x, 0, z], the farthest spot on the way with ground all the way to it
 */
export function reachOn(ground, from, to, step = 0.25) {
    const pieces = Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[2] - from[2]) / step));
    let reached = [from[0], 0, from[2]];
    for (let n = 1; n <= pieces; n++) {
        const spot = [from[0] + ((to[0] - from[0]) * n) / pieces, 0, from[2] + ((to[2] - from[2]) * n) / pieces];
        if (ground.heightAt(spot[0], spot[2]) === null) break;
        reached = spot;
    }
    return reached;
}
