// The train: the dragon in its harness in front, its wagons behind. Only for the eye. The drive (crossing.js) knows one
// loaded wagon and nothing of this; here the dragon and the further wagons follow that wagon, and nothing goes back.
// The dragon is light on its feet and has wings: it never presses on the deck and never falls. Pure, in fixed steps.
import { AXLE, FLY, START, WATER, deckUnder } from './crossing.js';
import { GRAVITY, STEP } from './truss.js';

export const LEAD = 2.7;   // cells from the middle of the first wagon to the dragon's feet, the rope tight (train.lead: a small picture needs more)
export const SLACK = 0.3;  // cells nearer it stands while nothing is pulled: the rope hangs
export const PITCH = 2.85; // cells from wagon to wagon: the ring of one lies at the back of the next
const PERCH = 0.6;         // cells behind the far bank's edge the dragon gets: the bank has no more room, so it lifts off and tows the rest from above its wagon
const HOVER = 2.4;         // cells above the ground it flies then: over what lies on the wagon
const CLIMB = 1.2;         // cells of the way on which it gains that height
const SAFE = 1.7;          // cells above where it stood it hovers when the deck gives way
const COME = 1.3;          // seconds the train takes to roll up to the bridge, or back to where it waits
const ARC = 3.2;           // cells a wet wagon is lifted on its way back (as the drive lifts the first)
export const APART = 1.7;   // cells from one dragon to the next, where others go over behind the one on foot
const BACK = 5;            // cells a second one of them goes back to the bank when the bridge gave way
const FLUTTER = 0.9;       // cells above the banks it flies meanwhile: none of them ever stands on nothing
const smooth = (share) => { const t = Math.max(0, Math.min(1, share)); return t * t * (3 - 2 * t); };

// Where wagon k waits while the bridge is built (the dragon stands at START then, or train.back cells before it), and where it stands ready to be loaded and to go.
const waits = (train, k) => START - train.back - train.lead + train.slack - k * PITCH, ready = (k) => START - k * PITCH;

/**
 * Cells the train waits further from the bridge (train.back), so that the dragon ends where something else begins on the screen: edge: px where the dragon ends at
 * its usual place, free: px from which on the room is taken, cell: px a cell. Never more than two wagons' lengths: the last wagon stays in the picture.
 */
export const backFor = (edge, free, cell) => Math.min(2 * PITCH, Math.max(0, (edge - free) / cell));

/**
 * wagons: how many. -> hitch: 0 the train waits, 1 it stands at the bridge. back: cells further from the bridge it waits, where the screen needs the room at the bank. dragon: { x, y, ground, gait } in cells, ground: the
 * height under its feet, null over open water, gait: 'stand' | 'walk' | 'fly'. pull: 1 the rope is tight, 0 it hangs. wagons: [{ x, y, tilt, state: 'roll' | 'fall' | 'wet', spilled }], x: the
 * middle of its wheels. afoot: the dragon goes over on foot – it is where the drive is, the one wagon the drive knows is not seen,
 * and it stands at the bridge from the start; company: so many other dragons walk behind it then, [{ x, y, ground, gait, turned }], each `apart` cells behind the one before it (the screen makes that more where its pictures are larger than the cells);
 * ground: null while nothing is under it and it flies, turned: it goes back to the bank.
 * events: { kind: 'spill', wagon } when one loses its load, { kind: 'plop', x } when one hits the water.
 */
export function createTrain(wagons = 1, lead = LEAD, afoot = false, company = 0) {
    return {
        apart: APART, company: Array.from({ length: afoot ? company : 0 }, (_, k) => ({ x: START - APART * (k + 1), y: 0, ground: 0, gait: 'stand', turned: false, air: false })),
        lead: afoot ? 0 : lead, slack: afoot ? 0 : SLACK, back: 0, afoot, hitch: afoot ? 1 : 0, pull: 0, rest: 0, flying: null, events: [],
        dragon: { x: START, y: 0, ground: 0, gait: 'stand' },
        wagons: Array.from({ length: wagons }, (_, k) => ({ x: afoot ? START : START - lead + SLACK - k * PITCH, y: 0, tilt: 0, vy: 0, spin: 0, since: 0, state: 'roll', spilled: false })),
    };
}

/** What fell off is on the wagons again. */
export function reload(train) {
    for (const wagon of train.wagons) wagon.spilled = false;
}

/** Whether the train stands at the bridge: the drive may begin. */
export const isUp = (train) => train.hitch >= 1;
/** Whether it stands still where it belongs: nothing moves that would need a new picture. */
export const isStill = (train, up) => train.hitch === (up || train.afoot ? 1 : 0) && train.pull < 0.01 && train.company.every(({ gait }) => gait === 'stand');

const tighten = (train, tight, fast = 9) => { train.pull += ((tight ? 1 : 0) - train.pull) * Math.min(1, fast * STEP); };
const ground = (run, x) => { const under = deckUnder(run, x); return Number.isNaN(under) ? null : under; };

function still(train, up) {
    const { dragon, wagons } = train, before = train.hitch;
    train.hitch = train.afoot ? 1 : up ? Math.min(1, before + STEP / COME) : Math.max(0, before - STEP / COME);
    const come = smooth(train.hitch);
    wagons.forEach((wagon, k) => Object.assign(wagon, { x: waits(train, k) + (ready(k) - waits(train, k)) * come, y: 0, tilt: 0, vy: 0, state: 'roll' }));
    train.flying = null;
    tighten(train, train.hitch > before, 3); // it pulls on the way up; on the way back the wagons roll by themselves, and it steps back to them
    Object.assign(dragon, { x: wagons[0].x + train.lead - train.slack * (1 - train.pull), y: 0, ground: 0, gait: train.hitch === before ? 'stand' : 'walk' });
}

function follow(train, run) {
    const { dragon, wagons } = train, [first] = wagons, { phase } = run;
    const fallen = phase === 'fall' || phase === 'swim' || phase === 'fly', flying = phase === 'fly';
    if (flying && !train.flying) train.flying = { dragon: { x: dragon.x, y: dragon.y }, wagons: wagons.map(({ x, y, tilt }) => ({ x, y, tilt })) };
    const line = flying ? Math.min(1, run.since / FLY) : 0, way = smooth(line);
    // the first wagon is the one the drive knows; on the way back it goes on to where it waits
    if (fallen && !first.spilled) { first.spilled = true; train.events.push({ kind: 'spill', wagon: 0 }); }
    Object.assign(first, { x: run.x + (waits(train, 0) - START) * way, y: run.y, tilt: run.tilt, state: phase === 'fall' ? 'fall' : fallen ? 'wet' : 'roll' });
    for (let k = 1; k < wagons.length; k++) {
        const wagon = wagons[k];
        if (flying) {
            const from = train.flying.wagons[k];
            Object.assign(wagon, { x: from.x + (waits(train, k) - from.x) * way, y: from.y * (1 - way) + (wagon.state === 'wet' ? ARC * Math.sin(Math.PI * line) : 0), tilt: from.tilt * (1 - way) });
        } else if (wagon.state === 'roll') {
            if (!fallen) wagon.x = run.x - k * PITCH;
            const back = deckUnder(run, wagon.x - AXLE), front = deckUnder(run, wagon.x + AXLE), gone = Number.isNaN(back) || Number.isNaN(front);
            if (gone && fallen) { // only with the first one: while that rolls, the rope carries the others over a hole
                Object.assign(wagon, { state: 'fall', vy: 0, spin: Number.isNaN(front) ? -1.1 : 1.1, spilled: true });
                train.events.push({ kind: 'spill', wagon: k });
            } else {
                const y = gone ? 0 : (back + front) / 2, tilt = gone ? 0 : Math.atan2(front - back, 2 * AXLE);
                wagon.y += (y - wagon.y) * Math.min(1, 12 * STEP);
                wagon.tilt += (tilt - wagon.tilt) * Math.min(1, 12 * STEP);
            }
        } else if (wagon.state === 'fall') {
            wagon.vy -= GRAVITY * STEP;
            wagon.y += wagon.vy * STEP;
            wagon.tilt += wagon.spin * STEP;
            if (wagon.y <= WATER) { Object.assign(wagon, { state: 'wet', since: 0 }); train.events.push({ kind: 'plop', x: wagon.x }); }
        } else {
            wagon.since += STEP;
            wagon.y = WATER - 0.45 - 0.35 * Math.exp(-2.5 * wagon.since) * Math.cos(9 * wagon.since) + 0.08 * Math.sin(4 * wagon.since);
            wagon.tilt *= 0.9;
        }
    }
    // the dragon
    if (flying) {
        tighten(train, true); // it pulls the wagon out of the water
        const from = train.flying.dragon, x = from.x + (START + train.slack * train.pull - from.x) * way;
        Object.assign(dragon, { x, y: from.y * (1 - way) + 0.9 * Math.sin(Math.PI * line), ground: ground(run, x), gait: line < 1 ? 'fly' : 'stand' });
        return;
    }
    let lift = SAFE;
    if (fallen) tighten(train, false); // nothing pulls: the rope hangs down to the wagon
    else {
        const room = run.gap + PERCH - run.x; // how far ahead of its wagon it can still walk
        tighten(train, phase === 'roll' && run.vx > 0);
        dragon.x = train.afoot ? run.x : run.x + Math.min(train.lead - train.slack * (1 - train.pull), room);
        lift = train.afoot ? 0 : HOVER * smooth((train.lead - room) / CLIMB); // on foot it walks on to the far bank
    }
    dragon.ground = ground(run, dragon.x);
    const wanted = dragon.ground === null ? Math.max(lift, SAFE) : dragon.ground + lift; // over a hole it flies; on a plank that gives it stays with its feet
    dragon.y += (wanted - dragon.y) * Math.min(1, 7 * STEP);
    dragon.gait = dragon.ground === null || dragon.y - dragon.ground > 0.2 ? 'fly' : phase === 'roll' && run.vx > 0 ? 'walk' : 'stand';
}

/**
 * Lets `seconds` pass. run: the drive, or null. up: without a drive, whether the train stands at the bridge (while it is
 * loaded, and before a drive) or waits on the bank.
 */
export function followTrain(train, run, seconds, up = false) {
    train.rest += seconds;
    while (train.rest >= STEP) {
        train.rest -= STEP;
        if (run && run.phase !== 'back') follow(train, run);
        else { if (run) train.hitch = 0; still(train, up && !run); } // back from the water: it waits again
        accompany(train, run);
    }
}

// The others on foot keep their distance behind the first, on the bank and on the deck it has just gone over. When the bridge gives way
// they flutter up as the first one does, and go back to where they waited.
function accompany(train, run) {
    const driving = run && run.phase !== 'back', fallen = driving && (run.phase === 'fall' || run.phase === 'swim' || run.phase === 'fly');
    train.company.forEach((one, k) => {
        const before = one.x, target = (fallen ? START : train.dragon.x) - train.apart * (k + 1);
        one.x = driving && !fallen ? target : before + Math.max(-BACK * STEP, Math.min(BACK * STEP, target - before));
        const under = driving ? ground(run, one.x) : 0, open = under === null || (fallen && one.x > 0 && one.x < run.gap); // a deck that falls is no ground
        one.ground = open ? null : under;
        one.y = open || one.air ? one.y + ((open ? FLUTTER : under) - one.y) * Math.min(1, 7 * STEP) : under;
        one.air = open || one.y - under > 0.05;
        if (!one.air) one.y = under; // it has landed
        Object.assign(one, { turned: one.x < before - 1e-6, gait: one.air ? 'fly' : Math.abs(one.x - before) > 1e-6 ? 'walk' : 'stand' });
    });
}

// A load lies on a wagon's bed in rows of three, the first row behind the upper edge of its wall.
export const PIECE = 0.33; // cells: half the width of a piece
export const BED_MOST = 9; // pieces that are seen on one wagon
const BED = 1.25;          // cells from the ground to the upper edge of the wall

/** Where the i-th piece lies, in cells from the middle of the wagon's wheels on the ground (y upwards). */
export function bedPlace(i) {
    const row = Math.floor(i / 3);
    return { x: ((i % 3) - 1) * 0.62 + (row % 2) * 0.2 - 0.1, y: BED + PIECE * (0.5 + row * 1.08) };
}

/** The pieces of a load where they are right now, the wagon being where it is: [{ kind, x, y, size }] in cells of the site. kinds: what lies on it. */
export function loadPlaces(wagon, kinds) {
    const cos = Math.cos(wagon.tilt), sin = Math.sin(wagon.tilt);
    return kinds.slice(0, BED_MOST).map((kind, i) => {
        const { x, y } = bedPlace(i);
        return { kind, x: wagon.x + x * cos - y * sin, y: wagon.y + x * sin + y * cos, size: PIECE };
    });
}
