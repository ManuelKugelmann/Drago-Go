// What a tap or a drag does in the land: which cells it covers, what comes away, what is set and what it costs, and the sum of a wall. Pure.
import { LAND, LAND_WORDS, PIECES, SUM_FROM, SUM_KINDS, SUM_MOST } from '../data/land.js';
import { MATERIALS, validMaterials } from '../care/materials.js';
import { cellAt, isFree, isGround, withCell } from './cells.js';
import { bears, pricesOf, thingAt, withoutThings } from './garden.js';

const BESIDE = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const inLand = ([, y]) => y >= -LAND.up && y < LAND.down;
const times = (price, many) => Object.fromEntries(MATERIALS.map((kind) => [kind, validMaterials(price)[kind] * many]));

/** The cells between two cells, both with them: { cells: [[x, y]] row by row from the bottom, wide, high }. */
export function spanOf([ax, ay], [bx, by]) {
    const left = Math.min(ax, bx), top = Math.min(ay, by), wide = Math.abs(ax - bx) + 1, high = Math.abs(ay - by) + 1, cells = [];
    for (let row = high - 1; row >= 0; row--) for (let column = 0; column < wide; column++) cells.push([left + column, top + row]);
    return { cells, wide, high };
}

/**
 * The shovel over these cells: earth and clay come away for nothing, what was built comes away and its price comes back whole.
 * Lumps stay (they come away by a right answer, as a whole), and so does the deep rock. A garden thing under it comes away whole, and its price comes back;
 * the ground that bears one stays.
 * -> { takes: [[x, y]], things: the garden things that come away, back: materials, lump: the lump under the first cell, or null }
 */
export function digPlan(ground, land, cells) {
    const takes = [], things = [], back = Object.fromEntries(MATERIALS.map((kind) => [kind, 0]));
    for (const [x, y] of cells) {
        const thing = thingAt(land.things, x, y);
        if (thing) {
            if (things.includes(thing)) continue;
            things.push(thing);
            for (const [material, many] of Object.entries(pricesOf([thing]))) back[material] += many;
            continue;
        }
        const { kind, built, lump } = cellAt(ground, land, x, y);
        if (lump || kind === 'air' || kind === 'deep' || bears(land.things, x, y)) continue;
        takes.push([x, y]);
        if (built) for (const material of MATERIALS) back[material] += validMaterials(PIECES[kind].price)[material];
    }
    return { takes, things, back, lump: cells.length ? cellAt(ground, land, ...cells[0]).lump ?? null : null };
}

/**
 * A piece over these cells: it is set where nothing is and no garden thing stands, and only where it holds: beside ground, a ladder or a piece that holds.
 * -> { sets: [[x, y]] in the order they are set, price: materials for all of them, loose: free cells that would hang in the air }
 */
export function buildPlan(ground, land, piece, cells) {
    const free = cells.filter((cell) => inLand(cell) && isFree(cellAt(ground, land, ...cell)) && !thingAt(land.things, ...cell)), name = ([x, y]) => `${x},${y}`;
    const wanted = new Map(free.map((cell) => [name(cell), cell])), holds = ([x, y]) => BESIDE.some(([stepX, stepY]) => {
        const beside = cellAt(ground, land, x + stepX, y + stepY);
        return isGround(beside) || beside.kind === 'ladder';
    });
    const sets = free.filter(holds), held = new Set(sets.map(name));
    for (let n = 0; n < sets.length; n++) { // from those that hold, to the wanted ones beside them
        for (const [stepX, stepY] of BESIDE) {
            const next = wanted.get(name([sets[n][0] + stepX, sets[n][1] + stepY]));
            if (next && !held.has(name(next))) { held.add(name(next)); sets.push(next); }
        }
    }
    return { sets, price: times(PIECES[piece].price, sets.length), loose: free.length - sets.length };
}

/** The land when the plan of a shovel or of a piece is done. */
export const afterDig = (ground, land, { takes, things = [] }) => takes.reduce((next, [x, y]) => withCell(ground, next, x, y, 'air'), things.length ? withoutThings(land, things) : land);
export const afterBuild = (ground, land, piece, { sets }) => sets.reduce((next, [x, y]) => withCell(ground, next, x, y, piece), land);

/** What is set as a sum: { wide, high, many, left, top } if it is a whole wall of SUM_FROM pieces and more, two to SUM_MOST wide and high, else null. */
export function sumOf(sets) {
    if (sets.length < SUM_FROM) return null;
    const columns = sets.map(([x]) => x), rows = sets.map(([, y]) => y), left = Math.min(...columns), top = Math.min(...rows);
    const wide = Math.max(...columns) - left + 1, high = Math.max(...rows) - top + 1;
    return wide > 1 && high > 1 && Math.max(wide, high) <= SUM_MOST && wide * high === sets.length ? { wide, high, many: sets.length, left, top } : null;
}

/** What is asked about the next wall: never the kind that was asked last. last: of SUM_KINDS, or null. */
export const nextKind = (last, random) => { const others = SUM_KINDS.filter((kind) => kind !== last); return others[Math.floor(random() * others.length)]; };

/**
 * The question for a wall. kind: 'all' asks for all pieces, 'rows' for the number of rows, 'each' for the pieces in a row. answers: how many (2 to 5).
 * -> { text, answers, right, key } as src/clear/ask.js takes it. The wrong answers are what a child gets who adds instead of multiplying,
 * takes the other measure, or counts a row or a piece too many or too few.
 */
export function sumQuestion(sum, kind, answers, random) {
    const { wide, high, many } = sum, wanted = { all: many, rows: high, each: wide }[kind];
    const near = kind === 'all'
        ? [many + wide, many - wide, many + high, many - high, wide + high, many + 1, many - 1, many + 10, 2 * (wide + high)]
        : [kind === 'rows' ? wide : high, wanted + 1, wanted - 1, wanted + 2, many - (kind === 'rows' ? wide : high), wanted * 2, wanted + 3];
    const wrong = [...new Set(near)].filter((value) => value > 0 && value !== wanted).slice(0, Math.max(1, Math.min(4, answers - 1)));
    const all = [wanted, ...wrong].map((value) => ({ value, at: random() })).sort((a, b) => a.at - b.at).map(({ value }) => value);
    return { text: LAND_WORDS.sums[kind](sum), answers: all.map(String), right: all.indexOf(wanted), key: `land ${kind} ${wide}x${high}`, typed: true };
}
