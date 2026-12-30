// "Räderwerk", pure: the machines of a round, what is right at each, and what each does when it is run with an answer. Chance is injected.
// A turn to the right (as a clock's hand) is 1, to the left -1. A sack on the beam is { at: hook, counted from the middle, weight }.
import { GEARS_BY_GRADE, gearsChapter } from '../../data/gears.js';
import { integer, pick, shuffled } from '../../tasks/chance.js';
import { createFresh } from '../fresh.js';

/** So many machines in a round, so many of them have to run at the first go. */
export const ALL = 8, NEEDED = 6;
/** Hooks on each side of the beam. */
export const HOOKS = 4;
/** Teeth that the wheels in the gap have together: 1 wheel, 2, 3 or 4 of them fill it, so the number alone decides. */
export const GAP = 24;
const FILL = { 1: [[24]], 2: [[12, 12], [10, 14], [14, 10], [16, 8], [8, 16]], 3: [[8, 8, 8], [6, 12, 6], [9, 6, 9], [7, 10, 7]], 4: [[6, 6, 6, 6]] };
const ROW = [8, 9, 10, 11, 12, 13, 14, 15, 16]; // teeth of the wheels in a row
const DRAWS = 60, POOL = 24, TRIES = 4000;
/** The kinds in which a number is typed. */
export const TYPED = ['turns', 'sum', 'far', 'twins'];

/** The row of a grade. closed: ids of topics the class has not had yet (src/storage/learned.js). */
export function levelFor(grade, closed = []) {
    const { less = {}, ...row } = GEARS_BY_GRADE.findLast(({ from }) => grade >= from) ?? GEARS_BY_GRADE[0];
    return Object.entries(less).reduce((now, [topic, instead]) => (closed.includes(topic) ? { ...now, ...instead } : now), row);
}

// ---- what a machine does ----

/** Which way each wheel of a row turns when the first one turns `way`: neighbours turn against each other. */
export const waysOf = (wheels, way) => wheels.map((_, i) => (i % 2 ? -way : way));
/** How often each wheel turns, with its sign, when the first one turns `turns` times: as many teeth pass everywhere, wheels in the middle change nothing. */
export const spinsOf = (wheels, turns) => waysOf(wheels, 1).map((way, i) => (way * turns * wheels[0]) / wheels[i]);
/** How hard sacks pull at their side of the beam: weight times hook, all added. */
export const pullOf = (sacks) => sacks.reduce((sum, { at, weight }) => sum + at * weight, 0);
/** Where the beam goes: 0 level, 1 all the way down on the right, -1 on the left. A small difference is seen, too. */
export function tiltOf(left, right) {
    const [l, r] = [pullOf(left), pullOf(right)];
    return l === r ? 0 : Math.sign(r - l) * Math.min(1, 0.35 + (1.3 * Math.abs(r - l)) / (l + r));
}
/** The beam with the child's answer on it. -> { left, right } */
export const filled = ({ kind, left, right, hole, sack, empty }, answer) => (empty ? { left: [...empty.left.map((at) => ({ at, weight: answer })), ...left], right: [...empty.right.map((at) => ({ at, weight: answer })), ...right] } : { left, right: [...right, kind === 'hang' ? { at: answer, weight: sack } : { at: hole, weight: answer }] });

/** Is this the answer? way: 1 or -1; gap: number of the set; turns, sum, far, twins: the number; hang: the hook. */
export const isRight = (machine, answer) => answer === machine.answer;
export const isWon = (right) => right >= NEEDED;
/** One sack on each side, as heavy as each other: there is nothing to reckon. */
export const alike = ({ kind, left, right, sack }) => kind === 'hang' && !right.length && left.length === 1 && left[0].weight === sack;
/** The chapter of the exercise book it counts for, or null. has: tells whether the class has a chapter. */
export const chapterOf = (machine, has) => (alike(machine) ? null : gearsChapter(machine.kind, has));

/** How far the little gate goes up when the machine is run with this answer: 1 open, less: it stops on the way, below 0: it is pressed shut. */
export function opensTo(machine, answer) {
    if (isRight(machine, answer)) return 1;
    if (machine.kind !== 'turns') return machine.kind === 'gap' ? -1 : 0;
    return Math.min(0.8, (0.8 * answer) / machine.answer); // stopped too early; whoever turned too far sees it fall back (the screen does that)
}

// ---- the machines ----

const row = (random, many) => { const wheels = []; while (wheels.length < many) { const one = pick(random, ROW); if (one !== wheels.at(-1)) wheels.push(one); } return wheels; };
const way = (random) => (random() < 0.5 ? 1 : -1);

function newWay(random, { wheels: [least, most] }) {
    const wheels = row(random, integer(random, least, most)), turns = way(random);
    return { kind: 'way', wheels, turns, answer: waysOf(wheels, turns).at(-1) };
}

/** Two or three sets, one of them with the right number of wheels: an odd number between the first and the last wheel lets both turn alike. */
function newGap(random) {
    const turns = way(random), needs = way(random), odd = turns === needs, right = pick(random, odd ? [1, 3] : [2, 4]), others = shuffled(random, odd ? [2, 4] : [1, 3]).slice(0, integer(random, 1, 2));
    const sets = shuffled(random, [right, ...others]).map((many) => pick(random, FILL[many])), [first, last] = row(random, 2);
    return { kind: 'gap', first: Math.min(first, 14), last: Math.min(last, 14), turns, needs, sets, answer: sets.findIndex((set) => set.length === right) };
}

/** ask 'crank': the big wheel shall turn `given` times, how often is the crank turned; 'big': the other way round. */
function newTurns(random, { small, ratio, big, uneven, between }) {
    const [first, last] = uneven ? pick(random, uneven) : [pick(random, small), 0], teeth = last || first * integer(random, ...ratio), rounds = integer(random, ...big), cranks = (rounds * teeth) / first;
    if (teeth > 48 || !Number.isInteger(cranks) || cranks > 20) return null;
    const ask = rounds > 1 && random() < 0.4 ? 'big' : 'crank', smaller = ROW.filter((one) => one !== first && one < teeth - 1), middle = between && smaller.length && random() < 0.5 ? [pick(random, smaller)] : []; // the last one is the large one
    return { kind: 'turns', wheels: [first, ...middle, teeth], turns: way(random), ask, given: ask === 'crank' ? rounds : cranks, answer: ask === 'crank' ? cranks : rounds };
}

/** All at one distance: 3 and 4 against ?, 9 against 5 and ?, 3 and 6 against 5 and ?. */
function newSum(random, { to, step }) {
    const at = integer(random, 2, 3), steps = to / step, all = integer(random, Math.min(5, steps), steps), part = () => integer(random, 1, all - 1), [a, b] = [part(), part()], form = pick(random, ['two', 'one', 'both']);
    const sack = (weight) => ({ at, weight: weight * step }), left = form === 'one' ? [sack(all)] : [sack(a), sack(all - a)], right = form === 'two' ? [] : [sack(b)];
    return { kind: 'sum', left, right, hole: at, answer: (form === 'two' ? all : all - b) * step };
}

const hooksOf = (random, many) => shuffled(random, Array.from({ length: HOOKS }, (_, i) => i + 1)).slice(0, many);
const sacksAt = (random, many, weights) => hooksOf(random, many).map((at) => ({ at, weight: integer(random, ...weights) }));

function newFar(random, { weights, left: there, right: beside }) {
    const left = sacksAt(random, there, weights), right = sacksAt(random, beside, weights), hole = pick(random, hooksOf(random, HOOKS).filter((at) => right.every((sack) => sack.at !== at)));
    const answer = (pullOf(left) - pullOf(right)) / hole;
    if (!Number.isInteger(answer) || answer < 1 || answer > 60 || (there === 1 && left[0].at === hole)) return null; // at the same hook there is nothing to reckon
    return { kind: 'far', left, right, hole, answer };
}

/** Two empty sacks that weigh the same, each at its own hook: an equation, with the unknown on one side (form 'one') or on both ('two'). empty: { left, right }, the hooks they hang from. */
function newTwins(random, { forms, weights }) {
    const [here, there] = [hooksOf(random, HOOKS), hooksOf(random, HOOKS)], full = (at) => ({ at, weight: integer(random, ...weights) });
    const machine = pick(random, forms) === 'two' ? { empty: { left: [here[0]], right: [there[0]] }, left: [full(here[1])], right: [full(there[1])] }
        : { empty: { left: [], right: there.slice(0, 2) }, left: here.slice(0, integer(random, 1, 2)).map(full), right: random() < 0.5 ? [full(there[2])] : [] };
    const more = machine.empty.right.reduce((all, at) => all + at, 0) - (machine.empty.left[0] ?? 0), answer = more && (pullOf(machine.left) - pullOf(machine.right)) / more;
    return Number.isInteger(answer) && answer >= 2 && answer <= 30 ? { kind: 'twins', ...machine, answer } : null;
}

function newHang(random, { same, weights, left: there = 1, right: beside = 0 }) {
    const left = sacksAt(random, there, weights), right = sacksAt(random, beside, weights), sack = same ? left[0].weight : integer(random, ...weights), answer = (pullOf(left) - pullOf(right)) / sack;
    if (!Number.isInteger(answer) || answer < 1 || answer > HOOKS || right.some(({ at }) => at === answer) || (!same && there === 1 && left[0].weight === sack)) return null;
    return { kind: 'hang', left, right, sack, answer };
}

const NEW = { way: newWay, gap: newGap, turns: newTurns, sum: newSum, far: newFar, twins: newTwins, hang: newHang };

/** What makes a machine the same task as another one, whatever its wheels look like. */
export const keyOf = ({ kind, wheels, turns, needs, sets, ask, given, left, right, hole, sack, empty }) => `gears:${kind}:${{
    way: () => [wheels.length, turns], gap: () => [turns, needs, sets.map((set) => set.length)], turns: () => [wheels[0], wheels.at(-1), ask, given],
}[kind]?.() ?? JSON.stringify([left, right, hole ?? sack ?? empty].map((side) => (Array.isArray(side) ? side.map(({ at, weight }) => (kind === 'sum' ? weight : [at, weight])) : side)))}`;

/** So many machines of a kind, none twice, those the child had lately last. */
function some(random, fresh, kind, plan, count) {
    const pool = new Map();
    for (let n = 0; n < TRIES && (pool.size < count || n < DRAWS) && pool.size < POOL; n++) { const machine = NEW[kind](random, plan ?? {}); if (machine) pool.set(keyOf(machine), machine); }
    return fresh.take(random, [...pool.values()], count, keyOf);
}

/** What a round begins with if it can: seen at a glance, nothing to reckon. */
const EASY = ['way', 'gap'];

/** Mixed, no two of a kind one after the other as long as that can be done. */
function mixed(random, machines) {
    const left = shuffled(random, machines), out = [];
    while (left.length) {
        const often = (kind) => left.filter((one) => one.kind === kind).length, most = Math.max(...left.map(({ kind }) => often(kind)));
        const other = left.filter(({ kind }) => kind !== out.at(-1)?.kind), next = other.find(({ kind }) => often(kind) === most && most * 2 > left.length) ?? (out.length ? null : other.find(({ kind }) => EASY.includes(kind))) ?? other[0] ?? left[0];
        out.push(...left.splice(left.indexOf(next), 1));
    }
    return out;
}

export function newRound({ grade, random, fresh = createFresh(), closed = [] }) {
    const level = levelFor(Math.round(Number(grade)) || 1, closed);
    return mixed(random, Object.entries(level.round).flatMap(([kind, count]) => some(random, fresh, kind, level[kind], count)));
}
