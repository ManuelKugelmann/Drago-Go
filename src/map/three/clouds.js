// Where the heaped clouds stand in the sky of the 3D map: small ones low over the land, larger ones above them, with calm blue between. Pure.

/** The sheet of painted clouds (scripts/cut-heaped-clouds.py): columns and rows, and how high a cell is for its width. */
export const CLOUD_SHEET = [3, 2], CLOUD_HIGH = 320 / 512;
/** From the horizon up: how many, how high their feet stand and how wide they are (degrees), how fast they go around (degrees a minute). */
const BANDS = [
    { count: 13, foot: [1.5, 6], wide: [11, 21], pace: 2 },
    { count: 8, foot: [9, 17], wide: [25, 40], pace: 4 },
    { count: 4, foot: [27, 40], wide: [38, 54], pace: 7 },
];
const RAD = Math.PI / 180;
/** A number between 0 and 1, always the same one. */
const chance = (i, n) => { const v = Math.sin(i * 91.7 + n * 47.3) * 43758.5453; return v - Math.floor(v); };

/**
 * -> { places: around, how high the foot is, how wide, how fast it goes around – radians and seconds; looks: the cell, 1 or -1 mirrored, and from how cloudy a sky on it is there, 0 to 1 }, four and three numbers a cloud
 */
export function cloudsAround() {
    const places = [], looks = [];
    let i = 0;
    for (const { count, foot, wide, pace } of BANDS) {
        for (let n = 0; n < count; n++, i++) {
            const own = (what) => chance(i, what), between = ([low, high], share) => low + (high - low) * share;
            places.push(((n + 0.75 * own(1)) / count) * 2 * Math.PI, between(foot, own(2)) * RAD, between(wide, own(3)) * RAD, (pace * RAD) / 60);
            // every other one is there on a fair day
            looks.push(Math.floor(own(4) * CLOUD_SHEET[0] * CLOUD_SHEET[1]), own(5) < 0.5 ? -1 : 1, n % 2 ? 0.25 + 0.6 * own(6) : 0);
        }
    }
    return { places: Float32Array.from(places), looks: Float32Array.from(looks) };
}
