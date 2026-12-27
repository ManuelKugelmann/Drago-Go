// The test drive: the loaded wagon rolls over the bridge. It gets across, or something gives way and it lands
// softly in the water and is brought back. Pure: fixed steps, the same bridge always ends the same way.
// The dragon that pulls it and the wagons behind it only follow (train.js): they have no say here.
import { STEP, GRAVITY, createTruss, stepTruss, plankAt } from './truss.js';
import { blueprint } from './site.js';

export const AXLE = 0.7; // cells from the middle of the wagon to each axle
export const START = -1, WATER = -4.3; // where the wagon waits, how deep the water lies
const SPEED = 1.9, PUSH = 2.4, WAIT = 0.7; // cells a second, a second squared, seconds the bridge settles first
const DEEPEST = -1.1, STEEPEST = 0.55; // a deck lower or steeper than this no longer carries the wagon
const SWIM = 1.5, CHEER = 1.5; // seconds
export const FLY = 1.3;      // seconds the way back from the water takes
const LONGEST = 40; // seconds, in case a wagon ever got stuck

export function createCrossing(site) {
    const { gap, cart } = site.level, plan = blueprint(site);
    return {
        site, truss: createTruss({ ...plan, water: WATER, banks: [0, gap] }), joints: plan.nodes, gap, time: 0, rest: 0,
        phase: 'roll', since: 0, // roll, fall, swim, fly – then 'back' (fell), or cheer – then 'across'
        x: START, y: 0, tilt: 0, vx: 0, vy: 0, spin: 0, from: null,
        loads: [{ x: 0, weight: (1 + cart) / 2 }, { x: 0, weight: (1 + cart) / 2 }],
        events: [], // 'snap', 'splash', 'creak', 'across' – the screen empties it
        creaked: 0,
    };
}

export const isOver = (run) => run.phase === 'back' || run.phase === 'across';

function enter(run, phase) {
    run.phase = phase;
    run.since = 0;
}

/** The height of the deck under an axle, or under a foot; NaN where nothing carries it. */
export function deckUnder(run, x) {
    if (x <= 0 || x >= run.gap) return 0;
    const under = plankAt(run.truss, x);
    if (!under || under.y < DEEPEST || Math.abs(under.slope) > STEEPEST) return NaN;
    return under.y;
}

function roll(run) {
    if (run.time > WAIT) run.vx = Math.min(SPEED, run.vx + PUSH * STEP);
    const end = run.gap - START;
    run.x = Math.min(end, run.x + run.vx * STEP);
    const back = deckUnder(run, run.x - AXLE), front = deckUnder(run, run.x + AXLE);
    if (Number.isNaN(back) || Number.isNaN(front)) {
        run.spin = Number.isNaN(front) ? -1.3 : 1.3;
        enter(run, 'fall');
        return;
    }
    run.y = (back + front) / 2;
    run.tilt = Math.atan2(front - back, 2 * AXLE);
    if (run.x >= end) { run.events.push('across'); enter(run, 'cheer'); }
}

function fall(run) {
    run.vy -= GRAVITY * STEP;
    run.vx *= 0.985;
    run.x = Math.min(run.gap - 1, Math.max(1, run.x + run.vx * STEP));
    run.y += run.vy * STEP;
    run.tilt += run.spin * STEP;
    if (run.y > WATER) return;
    run.events.push('splash');
    enter(run, 'swim');
}

const PHASES = {
    roll,
    fall,
    swim(run) {
        run.vx = 0;
        run.y = WATER - 0.45 - 0.35 * Math.exp(-2.5 * run.since) * Math.cos(9 * run.since) + 0.08 * Math.sin(4 * run.since);
        run.tilt *= 0.9;
        if (run.since < SWIM) return;
        run.from = { x: run.x, y: run.y };
        enter(run, 'fly');
    },
    fly(run) {
        const way = Math.min(1, run.since / FLY), eased = way * way * (3 - 2 * way);
        run.x = run.from.x + (START - run.from.x) * eased;
        run.y = run.from.y * (1 - eased) + 3.2 * Math.sin(Math.PI * way);
        run.tilt = 0.12 * Math.sin(Math.PI * way);
        if (way >= 1) { run.y = 0; run.tilt = 0; enter(run, 'back'); }
    },
    cheer(run) {
        run.vx = 0;
        if (run.since > CHEER) enter(run, 'across');
    },
};

/** One STEP of time. */
export function stepCrossing(run) {
    if (isOver(run)) return;
    const [back, front] = run.loads, riding = run.phase === 'roll';
    back.x = riding ? run.x - AXLE : -1; // off the deck nothing presses on it
    front.x = riding ? run.x + AXLE : -1;
    if (stepTruss(run.truss, run.loads)) run.events.push('snap');
    else if (riding && run.time - run.creaked > 0.7 && run.truss.bars.some((bar) => !bar.loose && bar.load > 0.7)) {
        run.creaked = run.time;
        run.events.push('creak');
    }
    run.time += STEP;
    run.since += STEP;
    PHASES[run.phase](run);
    if (run.time > LONGEST && riding) enter(run, 'fall');
}

/** Lets `seconds` of real time pass; what does not fill a step waits for the next call. */
export function advance(run, seconds) {
    run.rest += seconds;
    while (run.rest >= STEP) { run.rest -= STEP; stepCrossing(run); }
}

/** The whole drive at once. -> { crossed, broken, loads: { bar id: greatest load 0..1 } } */
export function testDrive(site) {
    const run = createCrossing(site);
    while (!isOver(run) && run.phase !== 'swim') stepCrossing(run);
    return report(run);
}

export function report(run) {
    const loads = {};
    for (const bar of run.truss.bars) loads[bar.id] = Math.max(loads[bar.id] ?? 0, bar.most);
    return { crossed: run.phase === 'across', broken: run.truss.broken, loads };
}

/** Why it gave way, for what the dragon says: 'rope' (one that was pressed and held nothing), 'bare' (a joint without a strut), 'bend' (a plank too long), 'strut' (one carried too much), 'shift' (it folded). */
export function causeOf(site, { broken }) {
    const { nodes } = blueprint(site), first = broken[0];
    const idle = site.struts.find((strut) => first?.slack.includes(strut.id));
    if (idle) { const [ax, ay] = idle.a.split(',').map(Number), [bx, by] = idle.b.split(',').map(Number); return { why: 'rope', x: (ax + bx) / 2, y: (ay + by) / 2, id: idle.id }; }
    if (!first) return { why: 'shift', x: site.level.gap / 2, y: 0 };
    const at = { x: first.x, y: first.y };
    if (first.kind === 'strut') return { why: 'strut', ...at };
    if (first.why === 'bend') return { why: 'bend', ...at };
    const bare = [first.a, first.b].map((index) => nodes[index]).find((node) => node?.kind === 'deck' && !site.struts.some((strut) => strut.a === node.key || strut.b === node.key));
    return bare ? { why: 'bare', x: bare.x, y: 0 } : { why: 'shift', ...at };
}
