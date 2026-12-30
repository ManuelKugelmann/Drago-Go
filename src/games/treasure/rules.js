// "Schatzkarte": a round of clues on one map, and what a dig is worth. Pure; chance is handed in.
// What each grade is asked stands in src/data/treasure.js.
import { integer, pick, shuffled } from '../../tasks/chance.js';
import { TREASURE_BANDS, TREASURE_CHAPTERS, TREASURE_FLAG, TREASURE_MARKS, TREASURE_NEEDS } from '../../data/treasure.js';
import { lineClue, pointClue, readClue, same, soundWay, wayClue } from './clues.js';
import { GRAPH_KINDS, graphClue } from './graphs.js';

export const CLUES = 8, NEEDED = 6;
export const LEAST = 5; // crossings a side of the map has at least, however small the window: fewer leave too few places
const ANEW = 40; // times a round of ways is started anew before an unsound way is kept
const EASY = 1; // of each easy sort of point a round has at most this many: both numbers alike, on the x-axis, on the y-axis
const PLAIN = 2; // and where numbers below zero are asked, at most this many points without one

/** The band of the grade: the last one that has begun and whose topic the class has had. */
export function bandFor(grade, closed = []) {
    const open = TREASURE_BANDS.filter((band) => band.fromGrade <= grade && !closed.includes(band.needs));
    const band = open.at(-1) ?? TREASURE_BANDS[0];
    return band.asks ? { ...band, asks: band.asks.filter((kind) => !closed.includes(TREASURE_NEEDS[kind])) } : band;
}

/** The map of a band in a window that shows `fit.across` by `fit.up` crossings at most. */
export function gridOf(band, fit = {}) {
    const across = Math.max(LEAST, fit.across ?? Infinity), up = Math.max(LEAST, fit.up ?? Infinity);
    if (band.kind === 'way') return { fromX: 0, toX: Math.min(band.size, across) - 1, fromY: 0, toY: Math.min(band.size, up) - 1, axes: false };
    if (band.from === 0) return { fromX: 0, toX: Math.min(band.to, across - 1), fromY: 0, toY: Math.min(band.to, up - 1), axes: true };
    const x = Math.min(band.to, Math.floor((across - 1) / 2)), y = Math.min(band.to, Math.floor((up - 1) / 2));
    return { fromX: -x, toX: x, fromY: -y, toY: y, axes: true };
}

const anywhere = (random, grid) => ({ x: integer(random, grid.fromX, grid.toX), y: integer(random, grid.fromY, grid.toY) });

/** Places for the landmarks: no two side by side or corner to corner, so their pictures do not lie on each other. */
function places(random, grid, count) {
    const all = [], apart = [];
    for (let x = grid.fromX; x <= grid.toX; x++) for (let y = grid.fromY; y <= grid.toY; y++) all.push({ x, y });
    for (const place of shuffled(random, all)) {
        if (apart.length < count && !apart.some((other) => Math.abs(other.x - place.x) <= 1 && Math.abs(other.y - place.y) <= 1)) apart.push(place);
    }
    return apart;
}

/**
 * Ways for a round, or null when one of them came out unsound (a corner of the map with every place around it taken);
 * with `anyway` such a way is kept, so that a round comes about whatever the map.
 */
function ways(random, band, grid, closed, anyway = false) {
    const kinds = shuffled(random, TREASURE_MARKS).slice(0, band.marks);
    const marks = places(random, grid, band.marks).map((place, index) => ({ ...kinds[index], ...place }));
    const most = Math.min(band.most, Math.max(grid.toX, grid.toY));
    const clues = [], kindsOfSteps = band.steps.filter((kind) => !closed.includes(kind.needs));
    let flag = anywhere(random, grid), last = null;
    for (let number = 0; number < CLUES; number++) {
        const others = marks.filter((mark) => mark !== last);
        const mark = marks.length > 0 ? pick(random, others.length > 0 ? others : marks) : { ...TREASURE_FLAG, ...flag };
        const taken = [...marks, ...clues.map((clue) => clue.at), ...clues.map((clue) => clue.start)];
        const count = pick(random, band.legs), clue = wayClue(random, { grid, start: { x: mark.x, y: mark.y }, mark, count, most, taken, kinds: number ? kindsOfSteps : [] }); // the first one shows how it goes
        if (!anyway && !soundWay(clue, count, taken)) return null;
        clues.push(clue);
        [flag, last] = [clue.at, mark];
    }
    return { marks, clues };
}

/** Points to be worked out: every kind has its turn before one comes again. The next one, of a kind that still finds a free place on the map; null where none does. */
function working(random, asks, on) {
    let bag = [];
    return () => {
        for (let tries = 0; tries < asks.length; tries++) {
            if (!bag.length) bag = shuffled(random, asks);
            const kind = bag.pop(), clue = kind === 'line' ? lineClue(random, on) : graphClue(random, kind, on);
            if (clue) return clue;
        }
        return null;
    };
}

function points(random, band, grid) {
    const clues = [], had = { alike: 0, onX: 0, onY: 0, plain: 0 };
    const sorts = ({ x, y }) => ({ alike: x === y, onX: y === 0, onY: x === 0, plain: grid.fromX < 0 && x >= 0 && y >= 0 });
    const fits = (at) => {
        const sort = sorts(at);
        if ((at.x === 0 && at.y === 0) || clues.some((clue) => same(clue.at, at))) return false;
        return !(sort.alike && had.alike >= EASY) && !(sort.onX && had.onX >= EASY) && !(sort.onY && had.onY >= EASY) && !(sort.plain && had.plain >= PLAIN);
    };
    const next = working(random, band.asks ?? [], { grid, fits });
    const reads = shuffled(random, Array.from({ length: CLUES - 1 }, (_, index) => index + 1)).slice(0, band.reads ?? 0); // never the first
    for (let number = 0; number < CLUES; number++) {
        const plain = () => (reads.includes(number) ? readClue : pointClue)(random, { grid, fits });
        const clue = !reads.includes(number) && random() < band.lines ? next() ?? plain() : plain();
        for (const [sort, is] of Object.entries(sorts(clue.at))) had[sort] += is ? 1 : 0;
        clues.push(clue);
    }
    return { marks: [], clues };
}

/**
 * A round: { band, grid, marks: [{ id, at, x, y }], clues }. closed: topics the class has not had yet.
 * fit: { across, up } – how many crossings the window can show; no clue leaves that map.
 */
export function newRound({ grade, random, closed = [], fit }) {
    const band = bandFor(grade, closed), grid = gridOf(band, fit);
    if (band.kind !== 'way') return { band, grid, ...points(random, band, grid) };
    let made = null; // one round in a thousand starts anew, on the smallest map
    for (let tries = 0; !made && tries < ANEW; tries++) made = ways(random, band, grid, closed);
    return { band, grid, ...(made ?? ways(random, band, grid, closed, true)) };
}

export const isRight = (clue, spot) => same(clue.at, spot);
/** Of the exercise book (data/treasure.js): the chapter, or null for a way that is only counted out. */
export const chapterOf = (clue) => TREASURE_CHAPTERS[clue.kind === 'way' ? clue.sort : clue.kind] ?? null;
export const isWon = (right) => right >= NEEDED;

/**
 * What a wrong dig, or a wrong reading, shows about the mistake: 'mirrored' – a direction of a way turned round; 'sign' – a
 * minus sign of a point overlooked or added; 'swapped' – the two numbers of a point exchanged; null – something else.
 */
export function slip(clue, spot) {
    if (GRAPH_KINDS.includes(clue.kind)) return null; // how it is worked out says more
    const from = clue.start ?? { x: 0, y: 0 };
    const [x, y, wentX, wentY] = [clue.at.x - from.x, clue.at.y - from.y, spot.x - from.x, spot.y - from.y];
    if (Math.abs(wentX) === Math.abs(x) && Math.abs(wentY) === Math.abs(y)) return clue.kind === 'way' ? 'mirrored' : 'sign';
    if (clue.kind !== 'way' && wentX === y && wentY === x) return 'swapped';
    return null;
}
