// Walking by keys, pure: what an arrow key leads to from where the dragon stands. Used in a place and on the adventure's map.
import { passable, thingAt } from './rules.js';

const STEPS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }; // up is away from the child: a row further back

/**
 * -> null (no walking key) | { walk: { x, y } } one tile on | { visit: thing } something stands there: what a tap on it does
 *    | { blocked: true } water, rock or the rim.
 */
export function keyStep(island, state, key) {
    const step = STEPS[key];
    if (!step) return null;
    const x = state.x + step[0], y = state.y + step[1];
    if (passable(island, state, x, y)) return { walk: { x, y } };
    const thing = thingAt(island, x, y);
    return thing ? { visit: thing } : { blocked: true };
}
