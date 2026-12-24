// Crowns of trees keep out of the houses: a tree steps away from the wall, and where there is no room for that it is a smaller one. Pure.
import { inPolygon, nearestOn } from '../tiles/ask.js';
import { raised } from './scale.js';
import { CELLS } from './sheet-cells.js';
import { ROOF_M, UNTOLD_M } from './sight.js';

/** As shares of the height of a tree: how far its crown reaches to the side, and where it begins. */
const LEAFY = [0.45, 0.4], CROWNS = { [CELLS.poplar]: [0.24, 0.3], [CELLS.fir]: [0.35, 0.1], [CELLS.spruce]: [0.35, 0.1] };
/** So far a tree steps aside; where that is not enough it is this much smaller, again and again; one that would be lower than LEAST_M is left out. */
const STEP_M = 4, SMALLER = 0.88, LEAST_M = 4.5;
/** A few leaves may touch the wall. */
const TOUCH_M = 0.4;

const roofOf = ({ props }) => raised(Number(props?.render_height) || UNTOLD_M) + ROOF_M;

/** The nearest wall that stands as high as the crown: { x, y, away }, away 0 inside the house; null when there is none in its reach. */
function wallIn(houses, x, y, height, [reach, from]) {
    let wall = null;
    for (const house of houses) {
        if (roofOf(house) <= height * from) continue;
        for (const rings of house.parts) {
            const within = inPolygon(x, y, rings);
            for (const ring of rings) {
                const [px, py] = nearestOn(x, y, [...ring, ring[0]]), away = within ? 0 : Math.hypot(x - px, y - py);
                if (away < height * reach - TOUCH_M && away < (wall?.away ?? Infinity)) wall = { x: px, y: py, away };
            }
        }
    }
    return wall;
}

/** plants: [x, y, height, cell]. housesAt(x, y, gap): the houses within so many metres; isFree(x, y): whether a trunk may stand there. */
export function besideWalls(plants, housesAt, isFree) {
    const kept = [];
    for (const [px, py, tall, cell] of plants) {
        const crown = CROWNS[cell] ?? LEAFY, houses = housesAt(px, py, tall * crown[0] + STEP_M);
        let x = px, y = py, height = tall, wall = houses.length ? wallIn(houses, x, y, height, crown) : null;
        if (wall?.away) {
            const step = Math.min(STEP_M, height * crown[0] - wall.away) / wall.away, to = [x + (x - wall.x) * step, y + (y - wall.y) * step];
            const next = wallIn(houses, ...to, height, crown);
            if ((next?.away ?? Infinity) > wall.away && isFree(...to)) { [x, y] = to; wall = next; }
        }
        while (wall && height >= LEAST_M) wall = wallIn(houses, x, y, (height *= SMALLER), crown);
        if (height >= LEAST_M || height === tall) kept.push([x, y, height, cell]);
    }
    return kept;
}
