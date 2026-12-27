// The room a garden thing takes in the land, and the things of a stored land. Pure.
// Kept in the stored land as things: [{ kind, look, x, y }]: x is the column its boxes are counted from, y the row of its foot (the free cell over the ground it stands on).
import { LAND_THINGS } from '../data/landThings.js';

const name = (x, y) => `${x},${y}`;
const whole = (value) => Number.isInteger(value);

/** The columns a kind takes, counted from its first one: [first, one after the last]. */
export function columnsOf(kind) {
    const { boxes } = LAND_THINGS[kind];
    return [Math.min(...boxes.map(([from]) => from)), Math.max(...boxes.map(([from, , wide]) => from + wide))];
}

/** The cells a thing takes: [[x, y]]. */
export function roomOf({ kind, x, y }) {
    const cells = [];
    for (const [from, up, wide, high] of LAND_THINGS[kind].boxes) for (let row = 0; row < high; row++) for (let column = 0; column < wide; column++) cells.push([x + from + column, y - up - row]);
    return cells;
}

/** The cells of ground that bear a thing: [[x, y]]. */
export function groundOf({ kind, x, y }) {
    return LAND_THINGS[kind].boxes.filter(([, up]) => !up).flatMap(([from, , wide]) => Array.from({ length: wide }, (_, column) => [x + from + column, y + 1]));
}

/** Stored things with everything unknown or broken removed, and none that stands in another. */
export function validThings(value) {
    const things = [], taken = new Set();
    for (const one of Array.isArray(value) ? value : []) {
        const kind = LAND_THINGS[one?.kind];
        if (!kind || !kind.looks.includes(one.look) || !whole(one.x) || !whole(one.y)) continue;
        const thing = { kind: one.kind, look: one.look, x: one.x, y: one.y }, cells = roomOf(thing).map(([x, y]) => name(x, y));
        if (cells.some((cell) => taken.has(cell))) continue;
        for (const cell of cells) taken.add(cell);
        things.push(thing);
    }
    return things;
}
