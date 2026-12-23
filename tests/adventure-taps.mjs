// Where to tap for a tile when a level is seen at a slant: for the tests here and for robots that play a level on the screen.
import { eyeOn, screenOf, tileUnder } from '../src/adventure/deep/eye.js';
import { groundOf } from '../src/adventure/deep/land.js';
import { lookOf, tileFor } from '../src/adventure/look.js';

const RIM = 7; // px from the rim of the picture
const SHARES = [0.5, 0.35, 0.65, 0.2, 0.8, 0.1, 0.9];

/** state: of the level (rules.js), the dragon stands at its x, y; width, height: of the picture. -> { x, y } where a tap means this tile, or null when no point does. */
export function tapOn(island, state, { width, height }, tile) {
    const ground = groundOf(island, Boolean(lookOf(island).closed)), size = { width, height, tile: tileFor(width) };
    const view = eyeOn(island, { x: state.x + 0.5, z: state.y + 0.5 }, size), thing = island.things.some(({ x, y }) => x === tile.x && y === tile.y);
    const { heightOf, footOf } = ground, high = heightOf(tile.x, tile.y);
    const points = SHARES.flatMap((down) => SHARES.map((right) => (thing
        ? screenOf(view, [tile.x + right, high + 0.9 * down, footOf(tile.x, tile.y)], size)
        : screenOf(view, [tile.x + right, high, tile.y + down], size))));
    return points.find(({ x, y }) => {
        if (x < RIM || x > width - RIM || y < RIM || y > height - RIM) return false;
        const seen = tileUnder(view, x, y, size, island, state, ground);
        return seen?.x === tile.x && seen.y === tile.y;
    }) ?? null;
}
