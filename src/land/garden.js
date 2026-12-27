// The garden's things in the land: where one can stand, what stands in a cell, what they cost. Pure. The room each takes: room.js.
import { MATERIALS, validMaterials } from '../care/materials.js';
import { LAND } from '../data/land.js';
import { LAND_THINGS } from '../data/landThings.js';
import { cellAt, isFree, isGround } from './cells.js';
import { chance } from './ground.js';
import { columnsOf, groundOf, roomOf } from './room.js';

const DROPS = 12, RISES = 6; // rows a thing sinks from where it was let go down to the ground, and rises out of ground that was tapped
const name = (x, y) => `${x},${y}`;
const rooms = new WeakMap(), feet = new WeakMap(); // of a list of things: every cell that is taken, and every cell of ground that bears one

function listed(kept, things, cellsOf) {
    let cells = kept.get(things);
    if (!cells) {
        cells = new Map();
        for (const thing of things) for (const [x, y] of cellsOf(thing)) cells.set(name(x, y), thing);
        kept.set(things, cells);
    }
    return cells;
}
/** The thing that takes a cell, or null. */
export const thingAt = (things, x, y) => listed(rooms, things, roomOf).get(name(x, y)) ?? null;
/** Whether a cell of ground bears a thing: it is not dug away from under it. */
export const bears = (things, x, y) => listed(feet, things, groundOf).has(name(x, y));

/** What a kind costs, as a whole purse. */
export const priceOf = (kind) => validMaterials(LAND_THINGS[kind].price);
/** What a list of things costs together. */
export const pricesOf = (things) => Object.fromEntries(MATERIALS.map((material) => [material, things.reduce((sum, { kind }) => sum + priceOf(kind)[material], 0)]));

/**
 * A thing let go over the cell [x, y]: it stands with its middle in that column, on the ground under it (or on top of the ground that was tapped).
 * -> { thing: { kind, look, x, y }, price } where it can stand, else { thing: null, why: a key of CANNOT (data/landThings.js), wanted: the thing as it would stand there }
 */
export function standPlan(ground, land, kind, [column, row]) {
    const { looks, small, plant } = LAND_THINGS[kind], [first, end] = columnsOf(kind), at = (x, y) => cellAt(ground, land, x, y);
    let y = row;
    for (let n = 0; n < RISES && isGround(at(column, y)); n++) y--;
    for (let n = 0; n < DROPS && !isGround(at(column, y + 1)); n++) y++;
    const x = column - first - Math.floor((end - first - 1) / 2);
    const thing = { kind, look: looks[Math.floor(chance(land.seed, 131, x, y) * looks.length)], x, y };
    const inLand = ([, at]) => at >= -LAND.up && at < LAND.down;
    if (!roomOf(thing).every((cell) => inLand(cell) && isFree(at(...cell)) && !thingAt(land.things, ...cell))) return { thing: null, why: 'full', wanted: thing };
    const under = groundOf(thing).map((cell) => at(...cell));
    if (!under.every((cell) => isGround(cell) && !cell.lump)) return { thing: null, why: 'uneven', wanted: thing };
    if (plant && !under.every((cell) => cell.kind === 'earth')) return { thing: null, why: 'earth', wanted: thing };
    if (!small && !under.every((cell) => !cell.built || cell.kind === 'earth')) return { thing: null, why: 'floor', wanted: thing };
    return { thing, price: priceOf(kind) };
}

/**
 * A drag with a thing in hand, from one cell to another: as many of its kind as fit side by side over those columns, from the left; a tap, or a drag
 * narrower than two of them, is one thing under the finger.
 * -> { things: those that can stand, not: those that cannot, as they would stand, why: of the first of them, price: of all that can stand, span, each: cells the drag and one thing are wide }
 */
export function rowPlan(ground, land, kind, [fromX], [toX, row]) {
    const [first, end] = columnsOf(kind), each = end - first, left = Math.min(fromX, toX), span = Math.abs(fromX - toX) + 1, many = Math.floor(span / each);
    const columns = many > 1 ? Array.from({ length: many }, (_, n) => left + n * each + Math.floor((each - 1) / 2)) : [toX];
    const things = [], not = [];
    let next = land, why = null;
    for (const column of columns) {
        const plan = standPlan(ground, next, kind, [column, row]);
        if (plan.thing) { things.push(plan.thing); next = withThing(next, plan.thing); } else { not.push(plan.wanted); why ??= plan.why; }
    }
    return { things, not, why, price: pricesOf(things), span, each };
}

/**
 * Where a thing that was just taken in hand is shown, so that its price is seen before a finger says where it goes: the column nearest to `middle`, no
 * further than `reach` columns from it, where it can stand without taking a column of `kept` ([first, last]: where the dragon stands). -> a cell, or null
 */
export function freePlace(ground, land, kind, [middle, row], reach, kept) {
    const [first, end] = columnsOf(kind);
    for (let far = 0; far <= reach; far++) {
        for (const column of far ? [middle + far, middle - far] : [middle]) {
            const { thing } = standPlan(ground, land, kind, [column, row]);
            if (thing && (thing.x + end - 1 < kept[0] || thing.x + first > kept[1])) return [column, row];
        }
    }
    return null;
}

/** The land with a thing in its next look: the child changes it by a tap, for nothing. */
export function relooked(land, thing) {
    const { looks } = LAND_THINGS[thing.kind], next = { ...thing, look: looks[(looks.indexOf(thing.look) + 1) % looks.length] };
    return { ...land, things: land.things.map((one) => (one === thing ? next : one)) };
}

/** The land with a thing more, or without some of its things. */
export const withThing = (land, thing) => ({ ...land, things: [...land.things, thing] });
export const withoutThings = (land, gone) => ({ ...land, things: land.things.filter((thing) => !gone.includes(thing)) });
