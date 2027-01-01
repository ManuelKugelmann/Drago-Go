// What a dragon as a 3D form does by itself while it stands there: it turns the short way round and its head comes after, it looks over its shoulder, holds its head askew, and now and then
// does something small (data/dragonIdles.js). Everything goes quickly to a place and rests there: what rests need not be painted anew. Pure: seconds and chance are handed in.
import { ASKEW, GLANCES_SPARED, OVER } from '../../data/dragonGlances.js';
import { IDLE_AFTER, IDLE_APART, IDLE_PACE, IDLE_SPARED, IDLES } from '../../data/dragonIdles.js';
import { choicesFor, likingsOf } from './likings.js';
import { lookOf, shoulderOf, wayRound } from './neck.js';
import { createPivot, pivotIn, stepPivot } from './pivot.js';
import { createTrail, stepTrail, trailIn } from './trail.js';
import { createTread, stepTread, treadIn } from './tread.js';

const TURNS = { two: 4, four: 3.4 }; // radians a second, on two legs and on four: it turns round and does not jump, and its feet have time to step
const COMES_AFTER = 7, TIPS = 5; // per second: how fast its head makes up for a turn of its body, and goes askew
const GIVES_UP = 0.35; // seconds in which it leaves off what it was doing, when something else begins

const some = ([least, more], chance) => least + more * chance();
const towards = (value, goal, by) => (value < goal ? Math.min(goal, value + by) : Math.max(goal, value - by));
const smooth = (t) => t * t * (3 - 2 * t);

/** beside: a set all dragons of one picture are in, so that no two do the same at once; its `most`, where it has one: so many of them do something at the same time */
export const createAlive = (chance, species, beside = new Set()) => ({ chance, beside, likes: likingsOf(species, chance), pace: some(IDLE_PACE, chance), heading: null, pivot: createPivot(), tread: createTread(), trail: createTrail(), high: 0, looked: null, carry: 0, over: 0, looks: false, overIn: 0.8 + chance(), to: 1, askew: 0, tips: 0, tipsIn: some(ASKEW.off, chance), small: null, last: null, smallIn: some(IDLE_AFTER, chance) });

/** goal: where it is to stand (headingFor), spin: null, or where it is on its way round and round; free: it stands on its feet and goes nowhere, goes: null, or what its place does with it: { walks, rounds, run, way } of stepTread(), way as its heading, hangs: what hangs on it may swing, high: how high it is over the ground, heights, fours: it goes on four legs */
export function stepHeading(alive, goal, dt, { spin = null, free = false, goes = null, hangs = false, high = 0, fours = false } = {}) {
    const from = alive.heading ?? goal, comesHome = goes && !goes.walks && treadIn(alive.tread);
    if (comesHome && spin === null) goal = from; // first its feet, then it turns
    if (alive.heading === null) alive.heading = goal;
    else if (spin !== null) alive.heading = spin;
    else { const most = TURNS[fours ? 'four' : 'two'] * dt; alive.heading += Math.max(-most, Math.min(most, wayRound(alive.heading, goal))); }
    if (goes) stepTread(alive.tread, { ...goes, way: wayRound(alive.heading, goes.way), turned: alive.heading - from, near: Math.cos(alive.heading), fours }, dt);
    stepPivot(alive.pivot, { from, to: alive.heading, goal: spin === null ? goal : null, free: free && !comesHome }, dt);
    stepTrail(alive.trail, dt > 0 ? [(alive.heading - from) / dt, (high - alive.high) / dt] : [0, 0], hangs, dt);
    alive.high = high;
}

/** Its feet are still on their way. */
export const turning = ({ pivot, tread, heading }) => Boolean(pivotIn(pivot, heading) || treadIn(tread));

/** seen: from which side it is seen, stands: how, for lookOf (neck.js), shows: () => the gaze it shows just now. When the side changes, its head begins where it was. */
export function stepCarry(alive, seen, stands, shows, dt) {
    const { heading, looked } = alive;
    alive.carry *= Math.exp(-COMES_AFTER * dt);
    if (looked && looked.seen !== seen) { const gaze = shows(); alive.carry += lookOf({ ...looked.stands, gaze }, looked.heading) - lookOf({ ...stands, gaze }, heading); }
    alive.looked = { seen, stands, heading };
}

/** behind: it is seen from there, child: it is there for the child, calls: it speaks to them or is glad, may: nothing else keeps it, side: which way it last looked, spared: the device has little to give */
export function stepOver(alive, { behind, child, calls, may, side, spared }, dt) {
    const times = child ? OVER.child : OVER.walks;
    if (!behind || !may) { alive.looks = false; alive.overIn = Math.min(alive.overIn, times.off[0]); } else if (calls) { alive.looks = true; alive.overIn = times.on[0]; } else if ((alive.overIn -= dt) <= 0) {
        alive.looks = !alive.looks;
        alive.overIn = some(alive.looks ? times.on : times.off, alive.chance) * (spared && !alive.looks ? GLANCES_SPARED : 1);
    }
    if (alive.looks && !alive.over) alive.to = shoulderOf(alive.heading, side);
    alive.over = towards(alive.over, alive.looks ? 1 : 0, dt / OVER.turns);
}

/** may: it stands or sits and nothing else keeps it, mood: its name */
export function stepAskew(alive, { may, mood }, dt) {
    if (!may) alive.tips = 0;
    else if ((alive.tipsIn -= dt) <= 0) {
        const much = ASKEW.moods[mood] ?? ASKEW.others;
        alive.tips = alive.tips ? 0 : much * (0.6 + 0.4 * alive.chance()) * (alive.chance() < 0.5 ? -1 : 1);
        alive.tipsIn = some(alive.tips ? ASKEW.on : ASKEW.off, alive.chance);
    }
    alive.askew += (alive.tips - alive.askew) * (1 - Math.exp(-TIPS * dt));
}

/** may: nothing else keeps it, spared: the device has little to give, fits: { mood: its name, lively: it has room and nobody waits for it, posed, sits, fours } for choicesFor() (likings.js) */
export function stepSmall(alive, { may, spared, ...fits }, dt) {
    const { small } = alive;
    if (small) {
        small.at += dt / IDLES[small.name].seconds;
        small.much = towards(small.much, may ? 1 : 0, dt / GIVES_UP);
        if (small.at < 1 && small.much > 0) return;
        alive.small = null;
        alive.smallIn = some(IDLE_AFTER, alive.chance) * alive.pace * (spared ? IDLE_SPARED : 1);
    }
    if (!may) { alive.smallIn = Math.max(alive.smallIn, 1.5); return; }
    if ((alive.smallIn -= dt) > 0) return;
    const others = [...alive.beside].filter((one) => one !== alive && one.small).map((one) => one.small);
    if (others.length >= (alive.beside.most ?? Infinity) || others.some((one) => one.at * IDLES[one.name].seconds < IDLE_APART)) { alive.smallIn = IDLE_APART * (1 + alive.chance()); return; }
    const all = choicesFor(alive.likes, { ...fits, last: alive.last, taken: others.map((one) => one.name) }), name = all[Math.floor(alive.chance() * all.length) % all.length];
    if (!name) { alive.smallIn = 1; return; }
    alive.last = name;
    alive.small = { name, at: 0, much: 1, to: Math.cos(alive.heading) < 0 ? -1 : 1 };
}

/** What of all that shows in a frame of motion.js. */
export const aliveIn = ({ heading, pivot, tread, trail, carry, over, to, askew, small }) => ({ heading, pivot: pivotIn(pivot, heading), tread: treadIn(tread), trail: trailIn(trail), carry, over: smooth(over), to, tilt: askew, small: small && { ...small } });
