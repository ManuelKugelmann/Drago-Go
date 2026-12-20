// Finding the way on an island. Pure.
import { passable } from './rules.js';

const SIDES = [[0, -1], [1, 0], [0, 1], [-1, 0]];

// Breadth-first from the dragon's tile to the first tile that `arrived` accepts.
// -> the tiles to step on, in order (empty when already there), or null when there is no way.
function search(island, state, arrived) {
    const key = (x, y) => y * island.width + x;
    const from = new Map([[key(state.x, state.y), null]]);
    const queue = [{ x: state.x, y: state.y }];
    for (let at = 0; at < queue.length; at++) {
        const here = queue[at];
        if (arrived(here.x, here.y)) {
            const path = [];
            for (let step = here; from.get(key(step.x, step.y)); step = from.get(key(step.x, step.y))) path.unshift(step);
            return path;
        }
        for (const [dx, dy] of SIDES) {
            const x = here.x + dx, y = here.y + dy;
            if (from.has(key(x, y)) || !passable(island, state, x, y)) continue;
            from.set(key(x, y), here);
            queue.push({ x, y });
        }
    }
    return null;
}

/** The shortest way to a tile. */
export function pathTo(island, state, x, y) {
    return passable(island, state, x, y) ? search(island, state, (tx, ty) => tx === x && ty === y) : null;
}

/** The shortest way to a tile next to a thing, from where it can be used. */
export function pathNextTo(island, state, thing) {
    return search(island, state, (x, y) => Math.abs(x - thing.x) + Math.abs(y - thing.y) === 1);
}
