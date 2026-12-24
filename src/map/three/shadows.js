// The shadows of houses on the ground: what the light (light.js) throws behind them, and a soft dark seam where a wall meets
// the ground on the sunny side. Flat shapes; the view draws every point of the screen only once, however many of them overlap. Pure.
import { cleanRing } from '../skeletonRoof.js';
import { LIGHT } from './light.js';
import { widened, wound } from './rings.js';

/** So far a shadow reaches for every metre of a house: shorter than the light would throw it, or the streets would be dark. */
const LONG = 0.7;
/** Where the shadow of a point one metre up lies. */
export const shadowWay = () => [(-LIGHT[0] / LIGHT[2]) * LONG, (-LIGHT[1] / LIGHT[2]) * LONG];
/** How dark it is at the wall and at its far end, and the seam (0–255). */
const AT_WALL = 255, AT_END = 150, SEAM = 240, SEAM_M = 2.8;

/** houses: of one block (houses.js). -> { points: Float32Array x, y per corner, darks: Uint8Array how dark it is there, indices } */
export function shadowsOf(houses) {
    const points = [], darks = [], indices = [], seams = [], [wx, wy] = shadowWay();
    const four = (corners, dark) => {
        const first = darks.length;
        for (const corner of corners) points.push(...corner);
        darks.push(...dark);
        indices.push(first, first + 1, first + 2, first, first + 2, first + 3);
    };
    for (const { rings: [ring], height, base } of houses) {
        const outline = wound(cleanRing(ring), true);
        if (outline.length < 3) continue;
        const wide = widened(outline, SEAM_M), far = ([x, y]) => [x + wx * height, y + wy * height];
        outline.forEach((a, i) => {
            const k = (i + 1) % outline.length, b = outline[k];
            // only walls that look away from the light throw one; the house itself covers the rest
            if ((b[1] - a[1]) * wx - (b[0] - a[0]) * wy > 0) four([a, far(a), far(b), b], [AT_WALL, AT_END, AT_END, AT_WALL]);
            else if (!base) seams.push([[a, wide[i], wide[k], b], [SEAM, 0, 0, SEAM]]);
        });
    }
    // the first shape at a point stays: a seam must not lighten the shadow of the house next door
    for (const seam of seams) four(...seam);
    return { points: Float32Array.from(points), darks: Uint8Array.from(darks), indices: darks.length < 65536 ? Uint16Array.from(indices) : Uint32Array.from(indices) };
}
