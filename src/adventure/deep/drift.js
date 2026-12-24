// The small things that move in a level (data/ambientLevels.js): where each is in the level's world, by the clock. Pure.
import { momentOf, roundOf } from '../../ambient/timing.js';

const FINE = 10; // momentOf is made for shares of a painting: its small sways are right for tiles divided by this
const NEAR = { across: 2.5, back: 1.5 }; // tiles round the middle of what is seen: there a thing of the air comes where none of its places is in view
const GOLDEN = 0.6180339887; // steps of this fill 0..1 evenly, however many are taken

const share = (round, step) => { const x = (round + 1) * step; return x - Math.floor(x); };

/** count of all, picked evenly, the same ones every time. */
export const pickedOf = (all, count) => (count >= all.length ? all : Array.from({ length: count }, (_, i) => all[Math.floor(((i + 0.5) * all.length) / count)]));

/** line: of AMBIENT_LEVELS. island: { width, height }. wet(x, y): that tile is water. -> [[x, z], ...] in tiles, the places it can be at; the front edge is at z = height */
export function placesOf(line, island, wet) {
    if (line.at) return line.at.map(([across, back]) => [across * island.width, (1 - back) * island.height]);
    const tiles = [];
    for (let y = 0; y < island.height; y++) for (let x = 0; x < island.width; x++) if (wet(x, y)) tiles.push([x + 0.5, y + 0.5]);
    return pickedOf(tiles, line.count);
}

/**
 * Where a thing is this time it comes: one of its places that the eye sees, another one each round. sees([x, z]): that spot is in the picture;
 * middle: [x, z], the middle of what is seen. Where none of its places is in view, a thing of the air comes near the middle;
 * one that belongs on something (`on`) stays away for this round: -> null
 */
export function placeIn(line, places, round, sees, middle) {
    const seen = places.filter(sees);
    if (seen.length) return seen[Math.floor(share(round + (line.seed ?? 0), GOLDEN) * seen.length)];
    if (line.on) return null;
    return [middle[0] + (share(round, GOLDEN) * 2 - 1) * NEAR.across, middle[1] + (share(round, GOLDEN * GOLDEN) * 2 - 1) * NEAR.back];
}

/**
 * seconds: by the clock. -> null: not to be seen now, else { round: how many times it has come, aside: tiles to the right of its place,
 * up: tiles over the ground there, size: tiles, cell, show: 0..1 }
 */
export function driftAt(line, seconds) {
    const [across = 0, up = 0] = line.way ?? [], one = { ...line, at: [[0, 0]], way: [across / FINE, -up / FINE] }; // in a painting y goes down
    const moment = momentOf(one, seconds);
    if (!moment || moment.show <= 0) return null;
    return { round: roundOf(one, seconds), aside: moment.at[0] * FINE, up: line.high - moment.at[1] * FINE, size: line.size * moment.size, cell: moment.cell, show: moment.show };
}