// The room a garden thing takes in the land, and the things of a stored land. Pure.
// Kept in the stored land as things: [{ kind, look, x, y }]: x is the column its boxes are counted from, y the row of its foot (the free cell over the ground it stands on).
// One that is laid out of planks (a bridge) has wide too: the cells it is long.
import { LAND_THINGS } from '../data/landThings.js';

const name = (x, y) => `${x},${y}`;
const whole = (value) => Number.isInteger(value);

/** The columns a kind takes, counted from its first one: [first, one after the last]. */
export function columnsOf(kind) {
    const { boxes } = LAND_THINGS[kind];
    return [Math.min(...boxes.map(([from]) => from)), Math.max(...boxes.map(([from, , wide]) => from + wide))];
}

/** The boxes of a thing: those of its kind; one laid out of planks is as wide as it was laid. */
export function boxesOf({ kind, wide }) {
    const { boxes, plank } = LAND_THINGS[kind];
    return plank ? boxes.map(([from, up, , high]) => [from, up, wide, high]) : boxes;
}

/** The cells a thing takes: [[x, y]]. */
export function roomOf(thing) {
    const cells = [], { x, y } = thing;
    for (const [from, up, wide, high] of boxesOf(thing)) for (let row = 0; row < high; row++) for (let column = 0; column < wide; column++) cells.push([x + from + column, y - up - row]);
    return cells;
}

/** The cells of ground that bear a thing: [[x, y]]. A bridge lies on its two ends. */
export function groundOf({ kind, x, y, wide }) {
    if (LAND_THINGS[kind].plank) return [[x, y + 1], [x + wide - 1, y + 1]];
    return LAND_THINGS[kind].boxes.filter(([, up]) => !up).flatMap(([from, , wide]) => Array.from({ length: wide }, (_, column) => [x + from + column, y + 1]));
}

/** The cells in which a thing bears whoever walks over it, as ground does: the planks of a bridge. [[x, y]] */
export function deckOf({ kind, x, y, wide }) {
    return LAND_THINGS[kind].plank ? Array.from({ length: wide }, (_, column) => [x + column, y + 1]) : [];
}

/** Whether a thing laid out of planks is so long as planks can make it. */
function laid(kind, wide) {
    const { plank } = LAND_THINGS[kind];
    return !plank || (whole(wide) && wide % plank.long === 0 && wide >= plank.least * plank.long && wide <= plank.most * plank.long);
}

/** Stored things with everything unknown or broken removed, and none that stands in another. */
export function validThings(value) {
    const things = [], taken = new Set();
    for (const one of Array.isArray(value) ? value : []) {
        const kind = LAND_THINGS[one?.kind];
        if (!kind || !kind.looks.includes(one.look) || !whole(one.x) || !whole(one.y) || !laid(one.kind, one.wide)) continue;
        const thing = { kind: one.kind, look: one.look, x: one.x, y: one.y, ...(kind.plank && { wide: one.wide }) }, cells = roomOf(thing).map(([x, y]) => name(x, y));
        if (cells.some((cell) => taken.has(cell))) continue;
        for (const cell of cells) taken.add(cell);
        things.push(thing);
    }
    return things;
}
