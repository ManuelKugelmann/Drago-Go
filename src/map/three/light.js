// The one light of the 3D map: from where the sun stands (sun.js) when the map opens, until then from the south-west.
// Baked into vertex colours, so a mesh needs no lit material. Pure.

/** Where it comes from, as a direction of length 1. */
export const LIGHT = (() => {
    const v = [-0.5, -0.45, 0.74];
    const length = Math.hypot(...v);
    return v.map((n) => n / length);
})();

/** Before anything is built, on the page and in the worker that builds the land: everything that is lit or throws a shadow asks LIGHT. */
export function aimLight(direction) { for (const i of [0, 1, 2]) LIGHT[i] = direction[i]; }

/** Brightness 0.68–1.12 of a face whose unit normal is (nx, ny, nz): x east, y north, z up. */
export function shade(nx, ny, nz) {
    return 0.68 + 0.44 * Math.max(0, nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]);
}

/** Brightness of a roof triangle [[x, y, z] × 3]: it faces up, whichever way it is wound. */
export function shadeOf(points) {
    const [a, b, c] = points;
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const length = Math.hypot(nx, ny, nz) || 1;
    if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    return shade(nx / length, ny / length, nz / length);
}
