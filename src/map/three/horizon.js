// What lies far behind the built land of the 3D map: hills and mountains, as rows of ridges one behind the other
// (view/solid/ridges.js draws them). They come from a coarse picture of the heights (relief.js). Pure.

/** The level of the coarse heights: a piece is some 200 km wide, one of its points 400 m. */
export const RIDGE_ZOOM = 7;
/** Pieces this near are fetched: mostly one or two, and they reach as far as anything can be seen. */
export const RIDGE_FETCH_M = 40_000;
/** So many directions are looked at, from north by east; the edge of a row is drawn with more points than that. */
export const LOOKS = 720, WAYS = LOOKS * 4;
/** The rows, the nearest first: the highest that is seen between `from` and `to` stands at the distance `at`. In metres. */
export const ROWS = [[1600, 3500, 2500], [3500, 8000, 5500], [8000, 18_000, 12_000], [18_000, 40_000, 27_000], [40_000, 110_000, 65_000]].map(([from, to, at]) => ({ from, to, at }));
/** When the child has gone this far, the rows are looked at anew. */
export const LOOK_AGAIN_M = 250;

/** Here the built land ends (view/solid/world.js), and the mist begins that the rows stand in. */
export const RIM_M = 990;
/** How high over the child the eye usually is. */
export const EYE_M = 115;
/** Twice the radius of the earth, a little more because the air bends the light: far things sink behind the curve. */
const CURVE_M = (2 * 6_371_000) / 0.87;
/** The next look along a direction is this much farther. */
export const STEP = 1.05;

/** Far hills are painted taller than they are, as one remembers them; what is tall already grows little. Angles over the horizon. */
const TIMES = 2.5, TALLEST = (13 * Math.PI) / 180;
export const taller = (angle) => (angle <= 0 ? angle : TALLEST * (1 - Math.exp((-angle * TIMES) / TALLEST)));

/** How steep one looks up from the eye to a place so high (both over the sea) and so far away; below 0: down to it. */
export const riseTo = (there, eye, away) => (there - eye - away ** 2 / CURVE_M) / away;

/** height(x, y): metres over the sea. -> per row and direction the angle over the horizon, as it is, and how high the place is that is seen there. */
export function skyline(height, x, y) {
    const angles = new Float32Array(ROWS.length * LOOKS), tops = new Float32Array(ROWS.length * LOOKS), eye = height(x, y) + EYE_M;
    ROWS.forEach(({ from, to }, row) => {
        for (let look = 0; look < LOOKS; look++) {
            const turn = (look / LOOKS) * 2 * Math.PI, east = Math.sin(turn), north = Math.cos(turn);
            let best = -Infinity, top = 0;
            for (let away = from; away <= to; away *= STEP) {
                const there = height(x + east * away, y + north * away), rise = riseTo(there, eye, away);
                if (rise > best) { best = rise; top = there; }
            }
            angles[row * LOOKS + look] = Math.atan(best);
            tops[row * LOOKS + look] = top;
        }
    });
    return { angles, tops };
}

/** The numbers of a row, a little to the left and right of a direction taken together. */
const around = (numbers, row, look, wide) => {
    let sum = 0;
    for (let i = -wide; i <= wide; i++) sum += numbers[row * LOOKS + ((look + i + LOOKS) % LOOKS)];
    return sum / (2 * wide + 1);
};

/** Where woods stand on a ridge, its edge is a row of crowns: up to so high, by row, as an angle. Far mountains have none. */
const CROWNS = [0.011, 0.006, 0.0025, 0, 0];
/** A crown is this many points wide. */
const CROWN = 5;
const chance = (n) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };
/** Soft up and down between 0 and 1 around the circle, with so many hills. */
function waves(way, hills, seed) {
    const at = (way / WAYS) * hills, i = Math.floor(at), f = at - i, soft = f * f * (3 - 2 * f);
    return chance((i % hills) + seed) * (1 - soft) + chance(((i + 1) % hills) + seed) * soft;
}
function crown(row, way) {
    if (!CROWNS[row]) return 0;
    const wood = Math.min(1, Math.max(0, waves(way, 70, row * 97) * 3 - 1)), across = ((way % CROWN) / CROWN) * 2 - 1;
    return CROWNS[row] * wood * (0.35 + 0.65 * chance(Math.floor(way / CROWN) + row * 31)) * Math.sqrt(1 - across * across * 0.8);
}

/** The land may hide the hills before it ends: it is looked at from here to its rim. */
const LAND_FROM_M = 550;
/** How high the built land would have to be at its rim to be seen as high as the highest of it is in this direction. */
function rimAt(land, x, y, turn) {
    let best = -Infinity;
    for (let away = LAND_FROM_M; away <= RIM_M; away += 55) best = Math.max(best, ((land(x + Math.sin(turn) * away, y + Math.cos(turn) * away) - EYE_M) * RIM_M) / away);
    return best + EYE_M;
}

/**
 * height(x, y): metres over the sea, coarse and far. land(x, y): how high the built land stands there over the child's ground.
 * -> { heights: how high the edge of every row stands over the child's ground, WAYS points one after the other; tops: metres over the sea there;
 *      rims: how high the built land is seen at RIM_M in each of the WAYS directions (rimAt); sea: how high that is over the sea }
 */
export function ridgesAround(height, x, y, land = (ex, ey) => height(ex, ey) - height(x, y)) {
    const { angles, tops } = skyline(height, x, y), heights = new Float32Array(ROWS.length * WAYS), seas = new Float32Array(ROWS.length * WAYS), fine = WAYS / LOOKS, sea = height(x, y);
    const seen = Float32Array.from({ length: LOOKS }, (_, look) => rimAt(land, x, y, (look / LOOKS) * 2 * Math.PI));
    const between = (numbers, way) => { const look = Math.floor(way / fine), share = (way % fine) / fine; return numbers[look] * (1 - share) + numbers[(look + 1) % LOOKS] * share; };
    ROWS.forEach(({ at }, row) => {
        // how high the mountains are changes from one direction to the next with every gap between them; the snow does not
        const own = angles.subarray(row * LOOKS, (row + 1) * LOOKS), calm = Float32Array.from({ length: LOOKS }, (_, look) => around(tops, row, look, 3));
        for (let way = 0; way < WAYS; way++) {
            heights[row * WAYS + way] = EYE_M + Math.tan(taller(between(own, way)) + crown(row, way)) * at;
            seas[row * WAYS + way] = between(calm, way);
        }
    });
    return { heights, tops: seas, rims: Float32Array.from({ length: WAYS }, (_, way) => between(seen, way)), sea };
}
/** Where the foot of a row stands, deep in the haze. */
export const footOf = ({ at }) => EYE_M - 0.17 * at;
