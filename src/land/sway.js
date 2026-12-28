// Nothing in the land lies on a ruler: every point of the drawn grid is pushed aside a little, smoothly, so that neighbours stay neighbours. Pure.
// The idea of space/bend.js for a land without a rim: there a map ends and its knots are kept; here every push follows from the seed and the point alone.
import { chance } from './ground.js';

// cells between two knots, and how far a knot is pushed at most, sideways and up or down. The first one pushes every corner of a cell by itself: no two
// cells are alike, but a row stays a row: its corners go sideways more than up and down.
const SWINGS = [{ apart: 1, far: [0.11, 0.04] }, { apart: 1.6, far: [0.085, 0.085] }, { apart: 5.5, far: [0.16, 0.16] }];
const BACK = 7; // steps back from a pushed point to the point of the grid it belongs to: each one leaves less than half of the fault before it
const soft = (t) => t * t * (3 - 2 * t);

/** seed: of the land. -> push(x, y): [dx, dy] in cells for a point of the grid. */
export function swayOf(seed) {
    const knot = (n, i, j, side) => (chance(seed, 41 + n * 2 + side, i, j) * 2 - 1) * SWINGS[n].far[side];
    return (x, y) => {
        const sum = [0, 0];
        SWINGS.forEach(({ apart }, n) => {
            const i = Math.floor(x / apart), j = Math.floor(y / apart), across = soft(x / apart - i), down = soft(y / apart - j);
            for (const side of [0, 1]) {
                const top = knot(n, i, j, side) * (1 - across) + knot(n, i + 1, j, side) * across, bottom = knot(n, i, j + 1, side) * (1 - across) + knot(n, i + 1, j + 1, side) * across;
                sum[side] += top * (1 - down) + bottom * down;
            }
        });
        return sum;
    };
}

/** push: of swayOf. -> the point of the grid that is pushed to (x, y), all in cells. */
export function unswayed(push, x, y) {
    let at = [x, y];
    for (let n = 0; n < BACK; n++) { const [dx, dy] = push(...at); at = [x - dx, y - dy]; }
    return at;
}
