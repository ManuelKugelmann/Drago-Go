// The mountains at the horizon of the 3D map, as a drawing of what is really there: for every direction and every height over the horizon which slope is seen,
// how far off it is, how high over the sea and how the light falls on it (view/solid/panorama.js colours it). From the coarse heights (relief.js). Pure.
import { EYE_M, riseTo, taller } from './horizon.js';

/** What stands between these distances is drawn; what is nearer are the rows of horizon.js. Metres. */
export const FROM_M = 18_000, TO_M = 128_000;
/** When the child has gone this far, it is drawn anew. */
export const DRAW_AGAIN_M = 3000;
/** So many points side by side. */
const COLUMNS = 4096;
/** A point is never finer than this, radians: the coarse heights have no more to show. */
const FINEST = 0.00052;
/** Mountains are painted so many times as high as they are, more than the hills before them; what is tall already grows less (taller). */
const TIMES = 5.2;
/** Angles over the horizon as they are painted: the drawing begins here, and what rises less than LEAST is no mountain. */
const LOW = -0.002, LEAST = 0.0075;
/** Air at either side of what is drawn. */
const BESIDE = 0.02;
const MOST_ROWS = 320, WHOLE = 2 * Math.PI;
/** What a point of the drawing holds, 0 to 255: the light on the slope, metres over the sea by HIGH_STEP, how far off by FAR_STEP, whether anything is there. */
export const HIGH_STEP = 15, FAR_STEP = TO_M / 255;

/** From here on there is snow in the mountains, metres over the sea, by month. */
const SNOW_M = [1000, 1000, 1200, 1600, 2000, 2400, 2700, 2800, 2600, 2100, 1600, 1200];
export const snowFrom = (month) => SNOW_M[month];

/** The slopes are asked over so many metres to either side, and drawn so many times as steep. */
const SLOPE_M = 260, STEEPER = 2.4;
/** The light comes from the left and from above, as in the paintings, wherever one looks: how much from the side, from behind the eye, from above. */
const LIGHT = { side: 0.75, back: 0.42, above: 0.45 };

/** The distances one looks at along a direction. */
export const looksAt = () => { const all = [FROM_M]; while (all.at(-1) < TO_M) all.push(all.at(-1) + Math.min(all.at(-1) * 0.012, 280)); return all; };

/** Where mountains stand: { from: the direction it begins (radians, from north by east), wide, high: the highest, painted }, or null. */
function arcOf(height, x, y, eye) {
    const looks = 360, tops = Array.from({ length: looks }, (_, look) => {
        const turn = (look / looks) * WHOLE, east = Math.sin(turn), north = Math.cos(turn);
        let best = -1;
        for (let away = FROM_M; away < TO_M; away += 700) best = Math.max(best, riseTo(height(x + east * away, y + north * away), eye, away));
        return taller(Math.atan(best), TIMES);
    });
    if (tops.every((top) => top < LEAST)) return null;
    // the widest gap between mountains is left out
    let gap = 0, after = 0;
    for (let first = 0; first < looks; first++) {
        let long = 0;
        while (long < looks && tops[(first + long) % looks] < LEAST) long++;
        if (long > gap) [gap, after] = [long, first + long];
    }
    const wide = Math.min(WHOLE, ((looks - gap) / looks) * WHOLE + 2 * BESIDE);
    return { from: (after / looks) * WHOLE - (wide < WHOLE ? BESIDE : 0), wide, high: Math.max(...tops) };
}

/**
 * Draws a few columns at a time: a generator, so that whoever draws can do other things in between. height(x, y): metres over the sea. x, y: the child.
 * -> returns null where there are no mountains, or { from, wide: radians, low, high: painted angles over the horizon of the lowest and the highest row, columns, rows, data: 4 numbers a point, the lowest row first }
 */
export function* drawPanorama(height, x, y, most = COLUMNS) {
    const eye = height(x, y) + EYE_M, arc = arcOf(height, x, y, eye);
    if (!arc) return null;
    const point = Math.max(arc.wide / most, FINEST), columns = Math.floor(arc.wide / point), top = arc.high * 1.12 + 3 * point;
    const rows = Math.min(MOST_ROWS, Math.ceil((top - LOW) / point)), tall = (top - LOW) / rows, data = new Uint8Array(columns * rows * 4), looks = looksAt();
    for (let column = 0; column < columns; column++) {
        if (column % 48 === 47) yield column;
        const turn = arc.from + ((column + 0.5) / columns) * arc.wide, east = Math.sin(turn), north = Math.cos(turn);
        let row = 0, best = LOW, seen = [0, 0, 0];
        for (const away of looks) {
            if (row === rows) break;
            const ex = x + east * away, ey = y + north * away, there = height(ex, ey), angle = taller(Math.atan(riseTo(there, eye, away)), TIMES);
            if (angle <= best) continue;
            best = angle;
            const next = Math.min(rows, Math.floor((best - LOW) / tall));
            if (next === row) continue;
            const climbs = [(height(ex + SLOPE_M, ey) - height(ex - SLOPE_M, ey)) / (2 * SLOPE_M), (height(ex, ey + SLOPE_M) - height(ex, ey - SLOPE_M)) / (2 * SLOPE_M)].map((one) => -one * STEEPER);
            // to the left of the look, and back to the eye
            const left = -climbs[0] * north + climbs[1] * east, back = -climbs[0] * east - climbs[1] * north;
            const light = (left * LIGHT.side + back * LIGHT.back + LIGHT.above) / Math.hypot(climbs[0], climbs[1], 1);
            seen = [Math.max(0, Math.min(255, 255 * (0.5 + 0.5 * light))), Math.max(0, Math.min(255, there / HIGH_STEP)), away / FAR_STEP];
            for (; row < next; row++) data.set([...seen, 255], (row * columns + column) * 4);
        }
        // the last point is covered in part, and the sky over it has the same colour, so the edge is smooth and has no rim
        for (let part = Math.max(0, (best - LOW) / tall - row); row < rows; row++, part = 0) data.set([...seen, Math.round(255 * Math.min(1, part))], (row * columns + column) * 4);
    }
    return { from: arc.from, wide: arc.wide, low: LOW, high: top, columns, rows, data };
}
