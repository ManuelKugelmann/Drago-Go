// The small things that move in a level (data/ambientLevels.js): where each is in the level's world, by the clock. Pure.
import { momentOf } from '../../ambient/timing.js';

const FINE = 10; // momentOf is made for shares of a painting: its small sways are right for tiles divided by this
const APART = 100; // the places lie so far apart in the numbers momentOf gets: where a thing is tells which place it took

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
 * places: of placesOf. seconds: by the clock. -> null: not to be seen now, else { place: which of them, aside: tiles to the right of it,
 * up: tiles over the ground there, size: tiles, cell, show: 0..1 }
 */
export function driftAt(line, places, seconds) {
    if (!places.length) return null;
    const [across = 0, up = 0] = line.way ?? [];
    const moment = momentOf({ ...line, at: places.map((_, i) => [i * APART, 0]), way: [across / FINE, -up / FINE] }, seconds); // in a painting y goes down
    if (!moment || moment.show <= 0) return null;
    const place = Math.round(moment.at[0] / APART);
    return { place, aside: (moment.at[0] - place * APART) * FINE, up: line.high - moment.at[1] * FINE, size: line.size * moment.size, cell: moment.cell, show: moment.show };
}