// The garden's things in the land: where one can stand, what stands in a cell, what they cost. Pure. The room each takes: room.js.
import { MATERIALS, validMaterials } from '../care/materials.js';
import { DIG, LAND } from '../data/land.js';
import { LAND_THINGS } from '../data/landThings.js';
import { beamUnder } from './beams.js';
import { cellAt, dugIn, isFree, isGround } from './cells.js';
import { openShare } from './field.js';
import { chance } from './ground.js';
import { columnsOf, deckOf, groundOf, roomOf } from './room.js';

const DROPS = 12, RISES = 6; // rows a thing sinks from where it was let go down to the ground, and rises out of ground that was tapped
const name = (x, y) => `${x},${y}`;
const RAMP = 0.5; // cells over which a foot comes up onto the planks of a bridge
const rooms = new WeakMap(), feet = new WeakMap(), decks = new WeakMap(); // of a list of things: every cell that is taken, every cell of ground that bears one, every cell of planks to walk on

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

/** Whether the planks of a bridge lie in a cell: whoever walks there is borne as by ground. */
export const walksOn = (things, x, y) => listed(decks, things, deckOf).has(name(x, y));
/** What a cell is to the dragon (roam.js): the planks of a bridge bear it as ground does, and so does a beam that lies flat on the cell; it walks between the bridge's rails; in other things it cannot stand. field: of field.js: where the shovel left ground in a cell that is gone, that is no room. */
export function walkerSees(ground, land, x, y, field) {
    const cell = cellAt(ground, land, x, y), thing = thingAt(land.things, x, y);
    if (isGround(cell) || walksOn(land.things, x, y) || beamUnder(land.beams, x, y - 1)) return 'ground';
    if (dugIn(land, x, y) && isFree(cell) && y >= ground.lawnAt(x) && openShare(field.at(land, x, y)) < DIG.roomy) return 'ground';
    return isFree(cell) && (!thing || LAND_THINGS[thing.kind].plank) ? 'air' : 'open';
}
/** How many cells higher than the ground a foot stands at x (it need not be a whole column) in the row y: on the planks of a bridge, and up onto them at its ends. */
export function deckRise(things, x, y) {
    const bridge = listed(decks, things, deckOf).get(name(Math.floor(x), y + 1));
    if (!bridge) return 0;
    return LAND_THINGS[bridge.kind].plank.thick * 2 * Math.min(1, (x - bridge.x) / RAMP, (bridge.x + bridge.wide - x) / RAMP);
}

/** What a kind costs, as a whole purse: one of it, or one plank of a thing laid out of planks. */
export const priceOf = (kind) => validMaterials(LAND_THINGS[kind].price);
/** How many planks a thing is laid out of; 1 for all others. */
const planksOf = ({ kind, wide }) => (LAND_THINGS[kind].plank ? wide / LAND_THINGS[kind].plank.long : 1);
/** What a list of things costs together. */
export const pricesOf = (things) => Object.fromEntries(MATERIALS.map((material) => [material, things.reduce((sum, thing) => sum + priceOf(thing.kind)[material] * planksOf(thing), 0)]));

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
 * A bridge let go over the cell [x, y] of a ditch: it lies from bank to bank, on the nearest ground to the left and to the right at the height of the ditch's
 * floor there. Both banks are equally high; it is as long as whole planks make it, with an end on each bank, and no longer than planks reach.
 * -> as rowPlan; things or not hold the one bridge, many: its planks, span: cells it is long, each: cells a plank is long
 */
export function spanPlan(ground, land, kind, [column, row]) {
    const { looks, plank } = LAND_THINGS[kind], at = (x, y) => cellAt(ground, land, x, y);
    let floor = row;
    for (let n = 0; n < RISES && isGround(at(column, floor)); n++) floor--;
    for (let n = 0; n < DROPS && !isGround(at(column, floor + 1)); n++) floor++;
    const told = (x, y, wide, why) => {
        const bridge = { kind, look: looks[Math.floor(chance(land.seed, 131, x, y) * looks.length)], x, y, wide };
        return { things: why ? [] : [bridge], not: why ? [bridge] : [], why, price: pricesOf([bridge]), many: wide / plank.long, span: wide, each: plank.long };
    };
    const least = plank.least * plank.long, loose = (why) => told(column - Math.floor((least - 1) / 2), floor, least, why);
    const bank = (step) => { for (let far = 1; far <= plank.most * plank.long; far++) if (isGround(at(column + step * far, floor))) return column + step * far; return null; };
    const topOf = (x) => { let y = floor; for (let n = 0; n < DROPS && isGround(at(x, y - 1)); n++) y--; return y; }; // the highest cell of a bank's ground
    const left = bank(-1), right = bank(1);
    if (left === null || right === null) return loose('ditch');
    const top = topOf(left), gap = right - left - 1, planks = Math.max(plank.least, Math.ceil((gap + 2) / plank.long)), wide = planks * plank.long;
    if (topOf(right) !== top) return loose('banks');
    if (planks > plank.most) return loose('far');
    const x = left + 1 - Math.floor((wide - gap) / 2), y = top - 1, bridge = { kind, x, y, wide };
    const inLand = ([, row]) => row >= -LAND.up && row < LAND.down;
    if (!roomOf(bridge).every((cell) => inLand(cell) && isFree(at(...cell)) && !thingAt(land.things, ...cell))) return told(x, y, wide, 'full');
    const ends = deckOf(bridge).filter(([column]) => column <= left || column >= right).map((cell) => at(...cell));
    if (!ends.every((cell) => isGround(cell) && !cell.lump)) return told(x, y, wide, 'uneven');
    if (!ends.every((cell) => !cell.built || cell.kind === 'earth')) return told(x, y, wide, 'floor');
    return told(x, y, wide, null);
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
