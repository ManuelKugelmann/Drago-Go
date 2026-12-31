// The country behind the built land of the 3D map, up to the mountains: rings of land around the child over the coarse heights, with the height of the woods and
// houses that cover it (view/solid/country.js draws it). So the land goes on where the built one ends. Pure.
import { EYE_M, RIM_M, riseTo, taller } from './horizon.js';
import { LIGHT } from './light.js';

/**
 * So many directions; the rings begin under the built land and end where the mountains begin, each so many times as wide as the one before, and at least so many metres wider. The child may have
 * gone LOOK_AGAIN_M (horizon.js) from their middle and look back over it: the built land that ends before it then has to end over the first ring, or the sky is seen through the gap.
 */
export const WAYS = 480;
const FROM_M = 80, TO_M = 18_500, WIDER = 1.05, APART_M = 34;
export const RINGS = (() => { const all = [FROM_M]; while (all.at(-1) < TO_M) all.push(Math.max(all.at(-1) * WIDER, all.at(-1) + APART_M)); return all; })();
/** The boxes of a slice (slices.js) are longer by this share at both ends, so that what lies between two rings is in one of them where they part. */
export const RING_SHARE = 0.08;
/** Up to the rim of the built land it is as high as that; from there on it turns by and by into the far country, whose hills are painted taller. */
const FAR_FROM_M = 2600;
/** The light on a slope, asked over so many metres to either side, and drawn so many times as steep. */
const SLOPE_M = 220, STEEPER = 5;
/** What stands on it is painted taller the farther it is, or nobody would see a wood any more: twice as high at this distance. A number of `on` is so many metres. */
const TWICE_M = 6000;
export const CROWN_STEP = 0.25;

/** How bright a slope lies in the light, 0 to 1. */
function lightOn(height, x, y) {
    const east = ((height(x + SLOPE_M, y) - height(x - SLOPE_M, y)) / (2 * SLOPE_M)) * STEEPER, north = ((height(x, y + SLOPE_M) - height(x, y - SLOPE_M)) / (2 * SLOPE_M)) * STEEPER;
    return Math.max(0, (LIGHT[2] - east * LIGHT[0] - north * LIGHT[1]) / Math.hypot(east, north, 1));
}

/** How high the land is painted over the child's ground, at a place that is so far away. height, land: as below; own: how high the child stands over the sea. */
export function paintedAt(height, land, own, x, y, away) {
    const far = Math.min(1, Math.max(0, (away - RIM_M) / (FAR_FROM_M - RIM_M))), soft = far * far * (3 - 2 * far);
    const painted = soft > 0 ? EYE_M + Math.tan(taller(Math.atan(riseTo(height(x, y), own + EYE_M, away)))) * away : 0;
    return soft < 1 ? land(x, y) * (1 - soft) + painted * soft : painted;
}

/**
 * height(x, y): metres over the sea, coarse and far. land(x, y): how high the built land stands there over the child's ground. x, y: the child.
 * crown(east, north, wide): how high a wood or a house is there (cover.js), wide: how far apart one asks.
 * -> { points: x, y from the child and how high over its ground, ring after ring, the farthest first; on: for each of them the light, 0 to 255, and how high what stands there is, by CROWN_STEP }
 */
export function countryAround(height, x, y, land, crown = () => 0) {
    const own = height(x, y), points = new Float32Array(RINGS.length * WAYS * 3), on = new Uint8Array(RINGS.length * WAYS * 2);
    let i = 0;
    for (const away of [...RINGS].reverse()) {
        const wide = Math.max(9, (2 * Math.PI * away) / WAYS), times = 1 + Math.min(1.5, away / TWICE_M);
        for (let way = 0; way < WAYS; way++, i++) {
            const turn = (way / WAYS) * 2 * Math.PI, east = Math.sin(turn) * away, north = Math.cos(turn) * away;
            points.set([east, north, paintedAt(height, land, own, x + east, y + north, away)], i * 3);
            on[i * 2] = Math.round(255 * Math.min(1, lightOn(height, x + east, y + north)));
            on[i * 2 + 1] = Math.min(255, Math.round((crown(east, north, wide) * times) / CROWN_STEP));
        }
    }
    return { points, on };
}

/** So many corners its triangles have between one direction and the next. */
export const CORNERS_A_WAY = (RINGS.length - 1) * 6;
/** The corners of its triangles, the farthest first, so that what is near covers what is behind it. first, many: only those from one direction on, corners: where they are written. */
export function countryCorners(first = 0, many = WAYS, corners = new Uint16Array(CORNERS_A_WAY * many)) {
    let i = 0;
    for (let ring = 0; ring < RINGS.length - 1; ring++) {
        const out = ring * WAYS, into = out + WAYS;
        for (let step = 0; step < many; step++) {
            const way = (first + step) % WAYS, next = (way + 1) % WAYS;
            corners[i++] = out + way; corners[i++] = into + way; corners[i++] = into + next;
            corners[i++] = out + way; corners[i++] = into + next; corners[i++] = out + next;
        }
    }
    return corners;
}
