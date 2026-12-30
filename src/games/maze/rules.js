// "Rechenhöhle", pure rules: a chain of numbers through a cave. The dragon carries a number into a tunnel, the signs in it
// change it one after the other, and the way goes on through the chamber with the number that comes out. That number is
// carried into the next tunnel. Every sign is a step of its own ("5, dann + 3, dann · 2"), so "Punkt vor Strich" has no say.
// Chance comes from the injected `random`.
import { MAZE_BY_GRADE } from '../../data/maze.js';
import { integer, pick, shuffled, weighted } from '../../tasks/chance.js';
import { bracketed, MINUS, whole } from '../../tasks/notation.js';
import { howMany } from '../how-many.js';

export const TUNNELS = 8; // tunnels in a round
export const NEEDED = 6; // of them right at the first try to win
const ROUGH = 200; // a larger number than this is only met when it is round
const TRIES = 60; // chains drawn for a tunnel; the best is taken

const DO = {
    plus: (value, by) => value + by,
    minus: (value, by) => value - by,
    times: (value, by) => value * by,
    divide: (value, by) => value / by,
    square: (value) => value * value,
    root: (value) => Math.sqrt(value),
    log: (value) => Math.log2(value),
};
const SIGN = { plus: '+', minus: MINUS, times: '·', divide: ':' };
const BACK = { plus: 'minus', minus: 'plus', times: 'divide', divide: 'times', square: 'root', root: 'square' };
const ALONE = { square: 'hoch 2', root: '√', log: 'log₂' }; // signs without a number of their own

/** What stands on a sign: '+ 5', '· 2', ': (−3)', 'hoch 2', '√'. */
export const signText = ({ kind, by }) => ALONE[kind] ?? `${SIGN[kind]} ${bracketed(by)}`;
export const apply = (value, { kind, by }) => DO[kind](value, by);

/** The row of a grade; closed: ids of topics the class has not had yet (src/storage/learned.js). */
export function levelFor(grade, closed = []) {
    const row = MAZE_BY_GRADE.findLast((one) => one.from <= (Math.round(Number(grade)) || 1)) ?? MAZE_BY_GRADE[0];
    const { without = {}, ...level } = row;
    // the topics of a row are new in its own first grade; later they are known
    for (const [topic, less] of Object.entries(Math.round(Number(grade)) === row.from ? without : {})) {
        if (closed.includes(topic)) Object.assign(level, less, { kinds: { ...level.kinds, ...less.kinds } });
    }
    return level;
}

const allowed = (level, value) => Number.isInteger(value) && value >= level.lowest && value <= level.highest && (Math.abs(value) <= ROUGH || value % 10 === 0);

/** Every sign that may hang where the dragon carries `value`, by kind. */
function signsFor(level, value, last) {
    const signs = {};
    for (const [kind, weight] of Object.entries(level.kinds)) {
        if (!weight || (last && BACK[last.kind] === kind)) continue; // + 5 and then − 5 leads nowhere
        const numbers = kind in ALONE ? [2] : kind === 'plus' || kind === 'minus' ? level[kind] : level.rows;
        const fits = numbers.filter((by) => {
            const next = DO[kind](value, by);
            if (!allowed(level, next) || next === value || (last?.kind === kind && last.by === by)) return false;
            if (kind === 'square') return Math.abs(value) >= 2 && Math.abs(value) <= 12;
            if (kind === 'root' || kind === 'log') return next >= 2;
            // done in the head: from the times table, with tens, or doubling and halving up to a hundred
            const easy = Math.abs(by) === 2 && Math.abs(value) <= 100;
            if (kind === 'times') return Math.abs(value) >= 2 && (Math.abs(value) <= 10 || easy || (value % 10 === 0 && Math.abs(value) <= 100));
            if (kind === 'divide') return Math.abs(next) >= 2 && (Math.abs(next) <= 10 || easy || (next % 10 === 0 && Math.abs(next) <= 100));
            return true;
        });
        if (fits.length) signs[kind] = { weight, fits };
    }
    return signs;
}

/** A tunnel with one sign is one sum; in a longer one nobody knows which it was. */
export const sumOf = ({ from, signs }) => (signs.length === 1 ? `${from} ${signText(signs[0])}` : '');
/** The chapter of the exercise book a tunnel belongs to: that of its hardest step the class has a chapter for (has: tells that of an id), else of the hardest one. */
export function chapterOf({ from, signs }, has = () => true) {
    const uses = (...kinds) => signs.some(({ kind }) => kinds.includes(kind)), below = from < 0 || signs.some(({ by, to }) => by < 0 || to < 0);
    const steps = Object.entries({
        logValue: uses('log'), squareRoot: uses('root'), power: uses('square'), negativeTimes: below && uses('times', 'divide'), negativeSums: below && uses('plus', 'minus'),
        divide: uses('divide'), times: uses('times'), minus: uses('minus'), plus: uses('plus'),
    }).filter(([, is]) => is).map(([kind]) => `math:${kind}`);
    return steps.find(has) ?? steps[0];
}

function drawChain(random, level, from, length) {
    const signs = [];
    let value = from;
    for (let n = 0; n < length; n++) {
        const open = signsFor(level, value, signs.at(-1));
        if (!Object.keys(open).length) return null;
        const kind = weighted(random, Object.fromEntries(Object.entries(open).map(([one, { weight }]) => [one, weight])));
        const sign = { kind, by: pick(random, open[kind].fits) };
        value = apply(value, sign);
        signs.push({ ...sign, to: value });
    }
    return signs;
}

// A good chain mixes its signs, multiplies or divides where the grade can, and leaves a number the next tunnel can do much with.
function worth(level, signs, from) {
    const kinds = new Set(signs.map(({ kind }) => kind)), end = signs.at(-1).to, points = ['times', 'divide', 'square', 'root', 'log'];
    let sum = kinds.size * 2;
    if (signs.some(({ kind }) => points.includes(kind))) sum += 3;
    sum += 3 * new Set(signs.map(({ kind }) => kind).filter((kind) => kind === 'root' || kind === 'log')).size; // seldom possible, and what these classes come for
    if (Math.abs(end) >= 3 && Math.abs(end) <= 12 && level.rows) sum += 1.5;
    if (end === from) sum -= 4;
    if (new Set(signs.map(({ to }) => to)).size < signs.length) sum -= 2;
    if (level.lowest < 0 && signs.some(({ to }) => to < 0)) sum += 1.5;
    return sum;
}

// What a child arrives at that slips: a sign left out, turned round, one row too far, a ten or a one beside it.
function slips(level, from, signs) {
    const end = signs.at(-1), run = (list) => list.reduce(apply, from), found = new Set();
    for (let left = 0; left < signs.length; left++) if (signs.length > 1) found.add(run(signs.filter((_, n) => n !== left)));
    signs.forEach((sign, n) => { if (sign.kind === 'plus' || sign.kind === 'minus') found.add(run(signs.map((one, m) => (m === n ? { ...one, kind: BACK[one.kind] } : one)))); });
    const near = end.kind === 'times' ? [end.by, -end.by, 10, -10] : [1, -1, 2, -2, 10, -10], before = signs.at(-2)?.to ?? from;
    if (end.kind === 'root' || end.kind === 'log') found.add(before / 2); // halved instead
    for (const by of near) found.add(end.to + by);
    if (level.lowest < 0) found.add(-end.to);
    for (const by of [3, -3, 5, -5]) if (found.size < 8) found.add(end.to + by);
    return [...found].filter((value) => Number.isInteger(value) && value !== end.to && value >= Math.min(0, level.lowest) && value <= level.highest * 1.2);
}

// `many` chambers. The right number is as often the smallest, a middle and the largest one: nothing is given away by its size.
function chambersOf(random, level, from, signs, many) {
    const right = signs.at(-1).to, wrong = shuffled(random, slips(level, from, signs));
    const lower = wrong.filter((value) => value < right), higher = wrong.filter((value) => value > right);
    const below = integer(random, 0, many - 1), few = Math.min(below, lower.length), rest = many - 1 - few;
    const picked = [...lower.slice(0, Math.max(few, many - 1 - higher.length)), ...higher.slice(0, rest)].slice(0, many - 1);
    const numbers = shuffled(random, [right, ...picked]);
    return { chambers: numbers, right: numbers.indexOf(right) };
}

function newTunnel(random, level, from, length, many) {
    let best = null;
    for (let turn = 0; turn < TRIES; turn++) {
        const signs = drawChain(random, level, from, length);
        const sum = signs ? worth(level, signs, from) + random() * 2 : -Infinity;
        if (signs && (!best || sum > best.sum)) best = { signs, sum };
    }
    return { from, signs: best.signs, ...chambersOf(random, level, from, best.signs, many) };
}

/** One round. -> [{ from, signs: [{ kind, by, to }], chambers: [number], right: index }]; each tunnel starts with the number the last one led to. */
export function newRound({ grade, random, closed = [] }) {
    const level = levelFor(grade, closed), many = howMany(random, level.steps.length), tunnels = [];
    let carried = integer(random, Math.max(3, level.lowest), Math.min(12, level.highest));
    for (const length of level.steps) {
        const tunnel = newTunnel(random, level, carried, length, many[tunnels.length]);
        tunnels.push(tunnel);
        carried = tunnel.signs.at(-1).to;
    }
    return tunnels;
}

/** The way through a tunnel step by step, each on its own: ['7 + 5 = 12', '12 · 2 = 24']. */
export function reckoned({ from, signs }) {
    let value = from;
    return signs.map((sign) => {
        const line = sign.kind === 'square' ? `${bracketed(value)} · ${bracketed(value)} = ${whole(sign.to)}` : sign.kind === 'root' ? `√${whole(value)} = ${whole(sign.to)}` : sign.kind === 'log' ? `log₂\u00a0${whole(value)} = ${whole(sign.to)}` : `${whole(value)} ${signText(sign)} = ${whole(sign.to)}`;
        value = sign.to;
        return line;
    });
}

export const isWon = (right) => right >= NEEDED;
