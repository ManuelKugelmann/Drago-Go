// The flight: steering, speed, gusts and clouds, the gates and the other dragons.
// Pure: no DOM, time comes in as seconds, chance from the injected `random`.
import { levelFor, passMarks, placeFor, thinkSeconds } from './rules.js';
import { createTrack, heightAt, curveAt, laneX, nearestLane, HALF, BOOST, SHOWN } from './track.js';

const STEP = 1 / 120;
const REACH = HALF - 0.4;      // as far as the finger can send the dragon
const EDGE = HALF + 2.2;       // the curve cannot carry it further than this
const SIDEWAYS = 14, TURNING = 95; // metres a second to the side, and how fast that changes
const PULL = 0.2;              // how strongly a bend carries the dragon outwards
const CLOUD = { seconds: 1.3, slower: 0.5 };
const SLOWEST = 0.5;           // while a line is read after a wrong gate the dragon flies at least so fast
const TAILWIND = 0.35;         // after the cloud of a wrong gate the wind carries the dragon so much faster at most
const GUST = { seconds: 0.6, more: 0.14 }; // for a full row of sparks
const BESIDE = 0.8;            // over the grass beside the way it is a little slower
const GLIDING = 2.3, LOWEST = 1.5; // height over the ground
const MAGNET = 0.55;           // seconds before a gate in which the dragon settles into its lane
const CATCH = 1.7;             // how near a spark must be
const AFTERGLOW = 1.4;  // seconds the flight goes on behind the finish

export function createRun({ gates, grade, random }) {
    const track = createTrack({ gates, grade, random });
    return {
        grade, gates, track, t: 0, rest: 0, done: false,
        z: 0, x: 0, side: 0, speed: track.cruise * 0.45, height: heightAt(track, 0) + GLIDING, lift: GLIDING, lean: 0,
        target: null,           // where the finger wants the dragon, in metres from the middle; null = no finger
        passed: 0, good: 0, bad: 0, streak: 0, sparks: 0, best: 0,
        last: null,             // { index, lane, right, at } of the gate passed last
        boost: 0, cloud: 0, gust: 0, over: 0,
        rivals: passMarks(grade).map((mark, i) => ({ mark, lead: 3 + i * 2.5, x: (i % 2 ? 1 : -1) * (HALF + 1), away: 0 })).reverse(),
        notes: [],              // { kind, … } for the screen; it empties the list
    };
}

/** The finger: x in metres from the middle of the way, or null when it is lifted. */
export function steer(run, x) { run.target = x === null ? null : Math.max(-REACH, Math.min(REACH, x)); }
// How many arches the gate ahead has; behind the last one, as many as that had.
const archesAhead = (run) => run.gates[Math.min(run.passed, run.gates.length - 1)].choices.length;
/** One arch of the gate ahead to the left (-1) or right (1), for the arrow keys. */
export function sidestep(run, direction) {
    const count = archesAhead(run);
    steer(run, laneX(Math.min(count - 1, Math.max(0, nearestLane(run.target ?? run.x, count) + direction)), count));
}

/** Seconds the result of a gate stands: after a wrong one as long as the line about it takes to read (rules.js: read). */
const shownFor = (run, last) => (last.right ? SHOWN.right : Math.max(SHOWN.wrong, run.gates[last.index].read ?? 0));

/** What stands on the board above: the question to come, or what became of the gate just passed. */
export function board(run) {
    const { last } = run;
    if (last && run.t - last.at < shownFor(run, last)) return { index: last.index, gate: run.gates[last.index], result: last };
    return run.passed < run.gates.length ? { index: run.passed, gate: run.gates[run.passed], result: null } : null;
}

export const place = (run) => placeFor(run.good, run.grade);
export const needed = (run) => levelFor(run.grade).needed;

function passGate(run) {
    const gate = run.gates[run.passed], lane = nearestLane(run.x, gate.choices.length), right = lane === gate.right;
    const before = place(run);
    run.last = { index: run.passed, lane, right, at: run.t };
    run.passed += 1;
    if (right) Object.assign(run, { good: run.good + 1, streak: run.streak + 1, boost: BOOST.seconds, cloud: 0 });
    else Object.assign(run, { bad: run.bad + 1, streak: 0, cloud: CLOUD.seconds, boost: 0, gust: 0 });
    run.best = Math.max(run.best, run.streak);
    run.notes.push({ kind: right ? 'right' : 'wrong', gate, overtook: place(run) < before, place: place(run), streak: run.streak });
}

function takeSparks(run, from) {
    for (const spark of run.track.sparks) {
        if (spark.taken || spark.z > run.z || spark.z <= from || Math.abs(spark.x - run.x) > CATCH) continue;
        spark.taken = true;
        run.sparks += 1;
        const row = run.track.sparks.filter((each) => each.row === spark.row);
        const full = row.every((each) => each.taken);
        if (full) run.gust = GUST.seconds;
        run.notes.push({ kind: full ? 'row' : 'spark', step: row.filter((each) => each.taken).length });
    }
}

const towards = (value, goal, most) => value + Math.max(-most, Math.min(most, goal - value));

// The way to a gate is long enough for the gust of a right gate. After a wrong one there is no gust, and the
// dragon would fly that way at its usual speed: a child who knows little would fly longest. So the wind makes up
// for it – just so much that the next question still stands as long as it must. Where the dragon says how one gets to the
// answer, the flight is slower instead, in the cloud: the line is read first, the next question comes after it.
// -> the share of the usual speed
function tailwind(run) {
    const { last, track } = run, next = track.stops[run.passed];
    if (!last || last.right || next === undefined) return 1;
    const left = last.at + shownFor(run, last) + thinkSeconds(run.gates[run.passed], run.grade) - run.t;
    return left > 0 ? Math.max(!last.right && run.gates[last.index].read ? SLOWEST : 1, Math.min(1 + TAILWIND, (next - run.z) / left / track.cruise)) : 1;
}

function step(run, dt) {
    const { track } = run;
    run.t += dt;
    for (const timer of ['boost', 'cloud', 'gust']) run[timer] = Math.max(0, run[timer] - dt);
    const beside = Math.abs(run.x) > HALF + 0.3;
    const wind = run.boost > 0 ? 1 + BOOST.more : run.gust > 0 ? Math.max(1 + GUST.more, tailwind(run)) : tailwind(run); // the tailwind may be less than 1: a line is read
    const goal = track.cruise * wind * (run.cloud > 0 ? CLOUD.slower : 1) * (beside && run.boost <= 0 ? BESIDE : 1);
    run.speed = run.speed < goal ? towards(run.speed, goal, (run.boost > 0 ? 75 : 20) * dt) : towards(run.speed, goal, (run.cloud > 0 ? 40 : BOOST.fade) * dt);

    const curve = curveAt(track, run.z), next = track.stops[run.passed];
    const wanted = run.target === null ? 0 : Math.max(-SIDEWAYS, Math.min(SIDEWAYS, (run.target - run.x) * 6.5));
    run.side = towards(run.side, wanted, TURNING * dt);
    let x = run.x + (run.side - curve * run.speed * run.speed * PULL) * dt;
    if (next !== undefined && next - run.z < run.speed * MAGNET) { // straight through the arch, not into its post
        const count = archesAhead(run), middle = laneX(nearestLane(run.x, count), count);
        if (run.target === null || Math.abs(run.target - middle) < ((2 * HALF) / count) * 0.6) x += (middle - x) * Math.min(1, 7 * dt);
    }
    run.x = Math.max(-EDGE, Math.min(EDGE, x));
    const lean = Math.max(-1, Math.min(1, run.side / SIDEWAYS + curve * 22));
    run.lean += (lean - run.lean) * Math.min(1, 7 * dt);

    const from = run.z;
    run.z += run.speed * dt;
    const ground = heightAt(track, run.z);
    // the dragon follows the land a little late: it stays up when the ground drops behind a hill
    run.height += (ground + GLIDING + (run.boost > 0 ? 0.5 : 0) - run.height) * Math.min(1, 3.4 * dt);
    run.height = Math.max(run.height, ground + LOWEST);
    run.lift = run.height - ground;

    takeSparks(run, from);
    if (next !== undefined && run.z >= next) passGate(run);
    for (const rival of run.rivals) {
        const missing = rival.mark - run.good;
        const lead = missing > 0 ? 5 + missing * 3.4 : -26;
        rival.lead += (lead - rival.lead) * Math.min(1, (missing > 0 ? 0.8 : 1.5) * dt);
        // they fly beside the way and well outside of the gates: following one tells nothing about the answer
        const z = run.z + rival.lead, gate = track.stops.some((stop) => Math.abs(stop - z) < 16);
        rival.away += ((gate ? 1 : 0) - rival.away) * Math.min(1, 3 * dt);
    }
    if (run.z >= track.length) {
        if (!run.over) run.notes.push({ kind: 'finish', place: place(run) });
        run.over += dt;
        if (run.over >= AFTERGLOW) run.done = true;
    }
}

/** Moves the flight on by `seconds` in fixed small steps. */
export function advance(run, seconds) {
    run.rest += seconds;
    while (run.rest >= STEP && !run.done) { step(run, STEP); run.rest -= STEP; }
}
