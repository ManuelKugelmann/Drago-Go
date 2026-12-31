// Pictures of field stones along the steps of the hill (ground.js), for the farm and the yard of its well.
import { sizeOf } from '../unpacked.js';
import { onBuilt } from '../scene3d/hillside.js';
import { shadeAlong, stonesAlong, tuftsAlong, wallLine } from './ground.js';
import { TUFT, TURF } from './turf.js';

export const WALL = { art: 'farm/wall', tall: 1.01 }; // units high, with the air over its lower places
const SHADE = 'map/ground/gravel', MOST = 3; // steps there are at most in a window
const GROWN = { before: 0.08, half: 0.05, apart: 0.24, from: 0.1 }; // grass at its foot: so far before the stones, how much nearer and farther, how close, where the wall is at least so high; units
/** What has to be loaded for them. */
export const WALL_ARTS = [WALL.art, SHADE, TURF[1]];

/** How a picture of stones lies along a line. land: of scene3d/hillside.js */
export function stonesOf(land, { art, tall }) { const [w, h] = sizeOf(land.picture(art)); return { tall, long: (tall * w) / h }; }

/** steps: as stepOf of ground.js; they run out to both sides of the window. */
export function layWalls(land, steps) {
    const { left, right } = land.seen();
    for (let i = steps.length; i < MOST; i++) for (const key of [`wall-${i}`, `wall-shade-${i}`, `wall-grass-${i}`]) land.stage.remove(key); // the window had another shape before
    steps.forEach((step, i) => {
        const line = wallLine(land.height, step, left * 1.5 - 1, right * 1.5 + 1);
        land.stage.mesh(`wall-${i}`, stonesAlong(line, { ...stonesOf(land, WALL), start: i * 6.1 }), land.picture(WALL.art), { edges: true });
        land.stage.lightOn(`wall-${i}`, onBuilt(land.light));
        land.stage.mesh(`wall-shade-${i}`, shadeAlong(land.height, line, 0.34, 0.5), land.picture(SHADE), { soft: true });
        const foot = line.filter(({ x }) => step.high(x) > GROWN.from).map(({ x, z }) => [x, z + GROWN.before]);
        land.stage.mesh(`wall-grass-${i}`, tuftsAlong(land.height, foot, GROWN.half, TUFT, GROWN.apart), land.picture(TURF[1]), { edges: true });
    });
}
