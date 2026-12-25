// How much air lies over a spot of a scene: the same sum as in the mesh shader of stage.js, for what the shader does not paint. Pure.

const smooth = (from, to, value) => {
    const share = Math.max(0, Math.min(1, (value - from) / (to - from)));
    return share * share * (3 - 2 * share);
};

/**
 * reach: [near, far], how far from the eye the air begins and where nothing else is left.
 * mist: null, or { field: [x0, z0, x1, z1], near, far, soft }: outside that field the air begins at `near` and is whole at `far`,
 * `soft` world units beyond its rim; inside it `reach` holds.
 * depth: of the spot along the eye's gaze; x, z: where it is on the ground. -> 0 (clear) .. 1 (only air)
 */
export function airAt({ reach, mist = null }, depth, x, z) {
    if (!mist) return smooth(reach[0], reach[1], depth);
    const [x0, z0, x1, z1] = mist.field, out = Math.hypot(Math.max(x0 - x, x - x1, 0), Math.max(z0 - z, z - z1, 0)), share = smooth(0, mist.soft, out);
    return smooth(reach[0] + (mist.near - reach[0]) * share, reach[1] + (mist.far - reach[1]) * share, depth);
}
