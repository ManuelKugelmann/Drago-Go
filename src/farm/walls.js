// Pictures of field stones along the steps of the hill (ground.js), for the farm and the yard of its well.
import { sizeOf } from '../unpacked.js';
import { onBuilt } from '../scene3d/hillside.js';
import { shadeAlong, stonesAlong, wallLine } from './ground.js';

export const WALL = { art: 'farm/wall', tall: 0.95 }; // units high
const SHADE = 'map/ground/gravel', MOST = 3; // steps there are at most in a window
/** What has to be loaded for them. */
export const WALL_ARTS = [WALL.art, SHADE];

/** How a picture of stones lies along a line. land: of scene3d/hillside.js */
export function stonesOf(land, { art, tall }) { const [w, h] = sizeOf(land.picture(art)); return { tall, long: (tall * w) / h }; }

/** steps: as stepOf of ground.js; they run out to both sides of the window. */
export function layWalls(land, steps) {
    const { left, right } = land.seen();
    for (let i = steps.length; i < MOST; i++) for (const key of [`wall-${i}`, `wall-shade-${i}`]) land.stage.remove(key); // the window had another shape before
    steps.forEach((step, i) => {
        const line = wallLine(land.height, step, left * 1.5 - 1, right * 1.5 + 1);
        land.stage.mesh(`wall-${i}`, stonesAlong(line, stonesOf(land, WALL)), land.picture(WALL.art), { edges: true });
        land.stage.lightOn(`wall-${i}`, onBuilt(land.light));
        land.stage.mesh(`wall-shade-${i}`, shadeAlong(land.height, line, 0.34, 0.5), land.picture(SHADE), { soft: true });
    });
}
