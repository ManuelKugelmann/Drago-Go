// The hill: a ridgeline of long descents and short climbs, one trunk that forks into a front (0) and a back (1) route and joins
// again, and what stands on it. Pure; chance comes from track.random. Lengths are world units, x runs downhill.
import { goodNumber, badNumber } from './rules.js';

export const RAMP = 260; // length of a fork or join ramp
export const CHASM_DEPTH = 520;
export const BUBBLE = 30; // radius of a number
const SLOPE = 0.28;
const FORK_LEAD = 420; // a route can be picked from here before the fork
const LOW = 22, HIGH = 112; // a number sits on the snow or needs a jump
const SLOT_MIN = 230, SLOT_MAX = 360;
const SAFE_START = 2500, SAFE_CHASM = 4000; // no rocks / chasms before these
const GOOD_SHARE = 0.46; // more than half of the numbers are wrong, so collecting everything never wins
const END_CLEAR = 500; // nothing new this close to the finish
export const FIRST_SLOT = 500; // where the first numbers lie, units from the start
const CLIMB_NUMBERS = 0.7, CLIMB_GOOD = 0.45; // of the places on a climb hold a number, the others coins; and so many of those numbers are right
// Behind a top the dragon flies: two numbers hang one over the other there, so high, so far behind the top, at so many of the
// places; and so far before them the way is clear.
const SKY = { low: 110, high: 190, from: 260, to: 620, share: 0.7, clear: 330 };
const OVERHEAD = 125, PAST_TOP = 160; // how high a number hangs over a climb: clear of the head of a grown dragon on its feet, within a hop; units behind a top that still count as the climb

// The hill's large shape is a ridgeline: long descents and, once in every round of the wave, a short steep climb. Three waves
// of one, two and three rounds make it; a slow fourth one makes every climb a little other than the last.
// A hill of its own for every ride: how wide a round is, and where the smaller waves begin.
const CLIMB = 0.22, ROUND = [250, 320], START = 0.9; // the steepest the three waves get, each; units of x for one radian; radians past the top where a ride begins
const SWAY = { high: 26, wide: 215 }, BUMPS = [{ high: 18, wide: 95 }, { high: 5, wide: 34 }]; // not part of the large shape: the dragon slides over them
const TAU = Math.PI * 2;

/** { wide, shift, sway, bumps: where each wave begins } from chance. */
export function createHill(random) {
    const wide = ROUND[0] + random() * (ROUND[1] - ROUND[0]);
    return { wide, shift: START * wide, sway: random() * TAU, bumps: BUMPS.map(() => random() * TAU) };
}

const largeAt = ({ wide, shift, sway }, x) => {
    const u = (x + shift) / wide;
    return SLOPE * x - CLIMB * wide * (Math.sin(u) + Math.sin(2 * u) / 2 + Math.sin(3 * u) / 3) + SWAY.high * Math.sin(x / SWAY.wide + sway);
};
/** The slope of the hill's large shape: below zero on a climb. Down is positive. */
export function riseAt({ hill }, x) {
    const u = (x + hill.shift) / hill.wide;
    return SLOPE - CLIMB * (Math.cos(u) + Math.cos(2 * u) + Math.cos(3 * u)) + (SWAY.high / SWAY.wide) * Math.cos(x / SWAY.wide + hill.sway);
}
export const groundAt = (track, x) => largeAt(track.hill, x) + BUMPS.reduce((sum, { high, wide }, i) => sum + high * Math.sin(x / wide + track.hill.bumps[i]), 0);
export const slopeAt = (track, x) => riseAt(track, x) + BUMPS.reduce((sum, { high, wide }, i) => sum + (high / wide) * Math.cos(x / wide + track.hill.bumps[i]), 0);

const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const backOffset = (x) => -55 + 24 * Math.sin(x / 120 + 1.7) + 9 * Math.sin(x / 41);

/** 0 = one trunk, 1 = the two routes are fully apart. */
export function splitAt(track, x) {
    for (const s of track.splits) if (x > s.a && x < s.b) return Math.min(smooth((x - s.a) / RAMP), smooth((s.b - x) / RAMP));
    return 0;
}

/** Height of route `d` (0..1, between front and back) relative to the trunk. */
export function laneOffset(track, d, x) {
    const k = splitAt(track, x);
    return k ? k * (42 * (1 - d) + backOffset(x) * d) : 0;
}

export function inChasm(track, lane, x) {
    for (const c of track.chasms) if (x > c.a && x < c.b && (c.lane === 2 || c.lane === lane)) return true;
    return false;
}

export const rimAt = (track, lane, x) => groundAt(track, x) + laneOffset(track, lane, x);
export const heightAt = (track, lane, x) => rimAt(track, lane, x) + (inChasm(track, lane, x) ? CHASM_DEPTH : 0);
export const atFork = (track, x) => track.splits.some((s) => x > s.a - s.lead && x < s.a + RAMP * 0.5);

/** `spacing` (1 = normal) pulls the numbers closer together for a slower ride. */
export function createTrack({ row, random, length, spacing = 1 }) {
    const track = { row, random, length, spacing, hill: createHill(random), splits: [], chasms: [], ents: [], nextSlot: FIRST_SLOT, forksDone: false };
    track.ents.push({ type: 'finish', x: length, lane: 0 });
    return track;
}

function numberAt(track, x, lane, good, h) {
    const n = good ? goodNumber(track.row, track.random) : badNumber(track.row, track.random);
    track.random(); // one draw as ever (it once chose between two kinds of number): the hills stay the ones the rides were measured on
    return { type: 'num', x, lane, good, n, h, taken: false };
}

// The signpost before a fork shows the first number of each route; exactly one of the two is right.
function addFork(track, a) {
    const goodLane = track.random() < 0.5 ? 0 : 1;
    const gate = [0, 1].map((lane) => ({ ...numberAt(track, a + RAMP + 40, lane, lane === goodLane, LOW), gate: true }));
    track.ents.push(...gate, { type: 'sign', x: a - 30, lane: 0, gate });
}

function addForks(track, toX) {
    const { random, splits } = track;
    let end = splits.length ? splits.at(-1).b : 200;
    while (!track.forksDone && end < toX) {
        const last = splits.at(-1);
        const chain = Boolean(last) && random() < 0.35; // the join runs straight into the next fork
        const a = chain ? end : end + 700 + random() * 400;
        const b = a + 1300 + random() * 900;
        if (b > track.length - END_CLEAR) { track.forksDone = true; break; }
        if (chain) {
            last.chain = true;
            track.ents = track.ents.filter((e) => !(e.type === 'gate' && e.x === last.b + 70));
        }
        splits.push({ a, b, lead: chain ? RAMP : FORK_LEAD, chain: false, joined: false });
        addFork(track, a);
        track.ents.push({ type: 'gate', x: b + 70, lane: 0, passed: false }); // checkpoint after a plain join
        end = b;
    }
}

function addSlot(track, x) {
    const { random, ents } = track;
    const k = splitAt(track, x);
    if (k > 0.05 && k < 0.95) return; // keep ramps clear
    for (const s of track.splits) if (x > s.a - 480 && x < s.a + RAMP + 150) return; // keep the way to a fork readable
    const number = (lane, h, share = GOOD_SHARE) => ents.push(numberAt(track, x, lane, random() < share, h));
    const coins = (x0, lane, n, arc, lift = 16) => {
        for (let i = 0; i < n; i++) ents.push({ type: 'coin', x: x0 + i * 26, lane, h: lift + (arc ? Math.sin((Math.PI * i) / (n - 1)) * arc : 0), taken: false });
    };
    const chasm = (lane) => { // a gap to jump, flagged ahead, with coins across
        const a = Math.round(x / 8) * 8, width = 96 + 8 * Math.floor(random() * 5), on = lane === 2 ? 0 : lane;
        track.chasms.push({ a, b: a + width, lane });
        ents.push({ type: 'warn', x: a - 240, lane: on });
        coins(a - 10, on, Math.round(width / 26) + 2, 55, 30);
    };
    // On a climb, and right behind its top, the dragon is slow: a number hangs over its head there, to be hopped for or left alone,
    // and nothing lies in its way that it could not get over.
    if (riseAt(track, x) < 0 || riseAt(track, x - PAST_TOP) < 0) {
        for (const lane of k <= 0.05 ? [0] : [0, 1]) {
            if (random() < CLIMB_NUMBERS) number(lane, OVERHEAD, CLIMB_GOOD);
            else coins(x, lane, 5, 0);
        }
        return;
    }
    // Behind a top it flies far: one number over the other, and only one of the two is right. The finger leads the dragon to it.
    if (riseAt(track, x - SKY.from) < 0 !== riseAt(track, x - SKY.to) < 0 && random() < SKY.share && !track.chasms.some((c) => c.b > x - SKY.clear)) {
        // nothing before them asks for a jump: who flies into them has chosen to fly
        track.ents = track.ents.filter((e) => !((e.type === 'rock' || (e.type === 'num' && !e.gate)) && e.x > x - SKY.clear));
        const upper = random() < 0.5;
        for (const lane of k <= 0.05 ? [0] : [0, 1]) for (const high of [false, true]) track.ents.push(numberAt(track, x, lane, high === upper, high ? SKY.high : SKY.low));
        return;
    }
    if (k <= 0.05) { // trunk: one shared line
        const r = random();
        if (r < 0.65) number(0, random() < 0.35 ? HIGH : LOW);
        else if (r < 0.75 && x > SAFE_START) ents.push({ type: 'rock', x, lane: 0, hit: false });
        else if (r < 0.85 && x > SAFE_CHASM && splitAt(track, x - 200) === 0 && splitAt(track, x + 450) === 0 && riseAt(track, x + 260) >= 0) chasm(2);
        else coins(x, 0, 6, random() < 0.4 ? 60 : 0);
        return;
    }
    for (const lane of [0, 1]) { // the back route is rougher and has more air
        const r = random();
        if (r < 0.6) number(lane, random() < (lane ? 0.4 : 0.15) ? HIGH : LOW);
        else if (r < (lane ? 0.72 : 0.66) && x > SAFE_START) ents.push({ type: 'rock', x, lane, hit: false });
        else if (lane && r < 0.82 && x > SAFE_CHASM && splitAt(track, x - 300) > 0.95 && splitAt(track, x + 450) > 0.95 && riseAt(track, x + 260) >= 0) chasm(1);
        else if (r < 0.92) coins(x, lane, 5, random() < 0.4 ? 60 : 0);
    }
}

/** Builds the hill ahead of the rider at `x` and forgets what lies far behind. */
export function extendTrack(track, x) {
    addForks(track, x + 4000);
    while (track.nextSlot < x + 1200 && track.nextSlot < track.length - END_CLEAR) {
        addSlot(track, track.nextSlot);
        track.nextSlot += (SLOT_MIN + track.random() * (SLOT_MAX - SLOT_MIN)) * track.spacing;
    }
    track.ents = track.ents.filter((e) => e.x > x - 300);
    track.chasms = track.chasms.filter((c) => c.b > x - 700);
    while (track.splits.length && track.splits[0].b < x - 1500) track.splits.shift();
}
