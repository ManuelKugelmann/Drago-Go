// The ride itself: the dragon slides down on its belly, walks up the climbs (gait.js), jumps and flies; routes, and what happens when it meets something.
// Pure: no DOM, time comes in as seconds, chance from the injected `random`.
import { groundAt, slopeAt, riseAt, laneOffset, inChasm, rimAt, splitAt, atFork, createTrack, extendTrack, CHASM_DEPTH, BUBBLE } from './track.js';
import { WINGS, FLY, canGlide, glide, canSteer, steer, beat, rest, cheer } from './wings.js';
import { WALK, walkSpeed, walksNow } from './gait.js';
import { paceFor, explain, starPoints, COIN_POINTS, CHECKPOINT_POINTS } from './rules.js';

const TAU = Math.PI * 2;
const STEP = 1 / 120;
const SECONDS = 75, CRUISE = 0.78; // about how long a round lasts, and how much of its fastest the dragon makes on the whole, climbs and all
const GRAVITY = 900;
const BELLY = { drag: 0.0011, pull: 0.55, min: 150, max: 390, jump: 360, chest: 20 }; // pull: how much of the slope's pull reaches a sliding dragon; chest: what touches it is measured from so high over the ground
const FLAT = { pull: 0.8, drag: 0.55, fast: 1.18 }; // pressed flat on its belly: more of the slope's pull, less rubbing, a higher fastest
const BOOST_SECONDS = 2.5, SLOW_SECONDS = 2;
const JUMP_TAP = 0.82, SUSTAIN_SECONDS = 0.28, SUSTAIN_LIFT = 0.75; // short tap = low hop, long press = higher
// s the dragon slides after a flight of at least FLIGHT s before it can push off again: a tap in that time jumps at its end.
// Not before a gap: there it always may jump.
const SETTLE = 0.25, FLIGHT = 0.25, GAP_NEAR = 110;
const TIP = -0.44; // thrown by a rock the dragon tips its nose up and lands on its belly again
const NOSE = { up: -0.55, down: 0.6, turn: 5 }; // in the air the nose follows the way of the flight, within these angles
// Generous both ways: easy to catch a right number, easy to miss a wrong one. In the air a wrong one is nearly as large as it looks:
// a long flight that takes whatever it meets must not come out ahead.
const GOOD_REACH = BUBBLE + 8, BAD_REACH = BUBBLE - 6, BAD_IN_AIR = BUBBLE - 3;
// A swipe right pushes, a swipe left brakes; both fade out on their own.
const THRUST = { seconds: 2.6, fastMax: 0.2, fastPush: 140, fastMin: 0.15, slowMax: 0.35, slowPush: 210, slowMin: 0.3 };

const angle = (a) => { a %= TAU; if (a > Math.PI) a -= TAU; if (a < -Math.PI) a += TAU; return a; };

export function createRun({ row, grade, random }) {
    const pace = paceFor(grade);
    const length = Math.round(SECONDS * BELLY.max * pace * CRUISE);
    // a slower ride is shorter; numbers move a little closer so it still has enough of them
    const track = createTrack({ row, random, length, spacing: (1 + pace) / 2 });
    extendTrack(track, 0);
    return {
        row, pace, length, track, t: 0, rest: 0, points: 0, streak: 0, good: 0, bad: 0, coins: 0,
        boost: 0, slow: 0, shake: 0, picked: 0, hold: false, aim: null, buffer: 0, flap: 0, toldTired: false, done: false,
        notes: [], // { text, tone: 'good' | 'bad' } for the screen to show; it empties the list
        // strength: of the wings, 0..1 (wings.js). beat: seconds since the last beat. tired: a beat was asked for and there was no strength
        rider: { x: 0, y: groundAt(track, 0), s: 220 * pace, walking: false, flat: false, vx: 0, vy: 0, ground: true, rot: 0, airTime: 0, lane: 0, d: 0, thrust: 0, stun: 0, hop: 0, jumpTime: 9, settle: 0, tumble: false, strength: 1, beat: 9, tired: 0, gliding: false },
    };
}

// Input. On the ground both jump. In the air a tap (a press that is already over) is a beat of the wings, a press that is held glides.
export function press(run) { run.hold = true; run.buffer = 0.14; }
export function tap(run) { run.buffer = 0.14; run.flap = 0.14; }
export function release(run) { run.hold = false; run.aim = null; }
/** Where the finger that is held lies in the world, { x, y }, as often as it is known: in the air the dragon flies there; on the ground a finger
 *  at or under it presses it flat and makes it fast, one over it takes off. Before press(). null: held without a place (a key). */
export function aim(run, point) { run.aim = point; }
/** Picks the back (1) or front (0) route; only counts at a fork. run.picked: how often the child did. */
export function chooseLane(run, lane) {
    const p = run.rider;
    if (run.done || !atFork(run.track, p.x)) return;
    run.picked += 1;
    if (p.lane === lane) return;
    p.lane = lane;
    p.hop = 1;
}
/** 1 = burst of speed, -1 = brake. */
export function thrust(run, direction) { if (!run.done) run.rider.thrust = direction; }

const note = (run, text, tone) => run.notes.push({ text, tone });

function leaveGround(p) {
    Object.assign(p, { ground: false, walking: false, airTime: 0, jumpTime: 9 });
}

function stumble(run, text) {
    Object.assign(run, { streak: 0, boost: 0, shake: 0.2 });
    note(run, text, 'bad');
}

function collect(run, e) {
    const p = run.rider;
    e.taken = true;
    if (!e.good) { // costs nothing but a little speed, and says why
        Object.assign(run, { streak: 0, bad: run.bad + 1, slow: SLOW_SECONDS, boost: 0 });
        p.s *= 0.6;
        p.vx *= 0.75;
        return note(run, `${explain(e.n, run.row)} – Kurz langsamer.`, 'bad');
    }
    run.streak += 1;
    run.good += 1;
    cheer(p);
    if (e.kind === 'boost') {
        Object.assign(run, { boost: BOOST_SECONDS, slow: 0 });
        return note(run, `${explain(e.n, run.row)} – Schneller!`, 'good');
    }
    const points = starPoints(run.streak);
    run.points += points;
    note(run, `${explain(e.n, run.row)} – ${points} Punkte!`, 'good');
}

function step(run, dt) {
    const { track, rider: p } = run;
    const lane = () => (p.d > 0.5 ? 1 : 0);
    const ground = (x) => groundAt(track, x) + laneOffset(track, p.d, x) + (inChasm(track, lane(), x) ? CHASM_DEPTH : 0);
    const slope = (x) => slopeAt(track, x) + (laneOffset(track, p.d, x + 1) - laneOffset(track, p.d, x - 1)) / 2;
    const slowest = BELLY.min * run.pace, fastest = BELLY.max * run.pace;

    for (const s of track.splits) {
        if (!s.joined && p.x >= s.b) { s.joined = true; if (!s.chain) p.lane = 0; } // plain join: front route again
    }
    if (p.d !== p.lane) {
        const dir = Math.sign(p.lane - p.d);
        p.d += dir * dt * 4.5;
        if ((p.lane - p.d) * dir <= 0) p.d = p.lane;
    }
    if (p.hop > 0) p.hop = Math.max(0, p.hop - dt * 4.5);
    if (p.thrust) {
        const fade = dt / THRUST.seconds;
        p.thrust = Math.abs(p.thrust) <= fade ? 0 : p.thrust - Math.sign(p.thrust) * fade;
    }
    const up = Math.max(0, p.thrust), down = Math.max(0, -p.thrust);
    const min = slowest * (1 + THRUST.fastMin * up - THRUST.slowMin * down);
    let max = fastest * (1 + THRUST.fastMax * up - THRUST.slowMax * down);
    let pushing = THRUST.fastPush * up - THRUST.slowPush * down;
    if (run.boost > 0) { max *= 1.35; pushing += 260; run.boost -= dt; }
    if (run.slow > 0) { max *= 0.6; run.slow -= dt; }
    if (run.shake > 0) run.shake -= dt;
    if (p.stun > 0) p.stun -= dt;
    if (p.settle > 0) p.settle -= dt;
    else if (run.buffer > 0) run.buffer -= dt;
    if (run.flap > 0) run.flap -= dt;
    if (p.tired > 0) p.tired -= dt;

    if (p.ground) {
        const th = Math.atan(slope(p.x)), climbing = riseAt(track, p.x) < 0;
        rest(p, dt, th);
        p.walking = walksNow(p.walking, climbing, p.s, th, run.pace);
        const led = run.hold && !!run.aim, wasFlat = p.flat;
        p.flat = led && run.aim.y > p.y - BELLY.chest && !p.walking; // the finger lies at or under it: pressed flat
        if (p.flat && run.flap <= 0) run.buffer = 0; // and that is no jump
        // the finger lies clearly over it: it takes off, when the finger came up from below or the wings are rested enough to fly
        else if (led && run.aim.y < p.y - BELLY.chest - FLY.clear && (wasFlat || p.strength > FLY.rested)) run.buffer = Math.max(run.buffer, 0.05);
        if (p.walking) { // on its feet: as fast as the climb lets it; a right number makes it run, a swipe a little quicker or slower
            const aim = walkSpeed(th, run.pace) * (run.boost > 0 ? WALK.run : 1) * (run.slow > 0 ? WALK.slowed : 1) * (1 + WALK.push * up - WALK.brake * down);
            p.s += Math.max(-WALK.ease * dt, Math.min(WALK.ease * dt, aim - p.s));
        } else {
            // down the hill it gains speed; up a climb what it gained carries it for a while, and nothing holds its speed up there
            const pull = climbing && th < 0 ? GRAVITY * Math.sin(th) * WALK.pull - WALK.rub : GRAVITY * Math.sin(th) * (p.flat ? FLAT.pull : BELLY.pull);
            if (p.flat) max *= FLAT.fast;
            p.s += (pull + pushing - BELLY.drag * (p.flat ? FLAT.drag : 1) * p.s * p.s) * dt;
            if (p.s > max) p.s = Math.max(max, p.s - 500 * dt);
            if (!climbing && p.s < min) p.s = Math.min(min, p.s + 300 * dt);
        }
        p.vx = p.s * Math.cos(th);
        p.vy = p.s * Math.sin(th);
        const gap = run.buffer > 0 && track.chasms.some((c) => c.a > p.x && c.a - p.x < GAP_NEAR && (c.lane === 2 || c.lane === p.lane));
        if (run.buffer > 0 && p.stun <= 0 && (p.settle <= 0 || gap)) {
            run.buffer = run.flap = 0;
            p.vy -= p.walking ? WALK.jump : BELLY.jump * JUMP_TAP;
            leaveGround(p);
            p.jumpTime = 0;
            if (gap) p.vx = Math.max(p.vx, 235); // right before a gap the jump always carries far enough
        } else {
            const nx = p.x + p.vx * dt;
            if (slope(nx) * p.vx > p.vy + GRAVITY * dt + 12 || inChasm(track, p.lane, nx)) leaveGround(p); // the ground drops away
            else { p.x = nx; p.y = ground(nx); p.rot = Math.atan(slope(nx)); }
        }
    }
    if (!p.ground) {
        if (run.hold && !p.tumble && p.jumpTime < SUSTAIN_SECONDS && p.vy < 0) p.vy -= GRAVITY * SUSTAIN_LIFT * dt;
        p.jumpTime += dt;
        p.beat += dt;
        // a tap in the air: one beat of the wings, unless the ground is so near that the tap means the next jump
        if (run.flap > 0 && !p.tumble && p.airTime > 0.05 && !(p.vy > 0 && ground(p.x) - p.y < 28)) {
            run.buffer = run.flap = 0;
            if (beat(p, ground(p.x) - p.y)) p.jumpTime = 9;
            else if (p.strength <= 0) {
                p.tired = 0.6;
                if (!run.toldTired) note(run, 'Müde Flügel! Beim Rutschen ruhen sie sich aus.', 'tip'); // said once a ride
                run.toldTired = true;
            }
        }
        const steered = !!run.aim && canSteer(p, run.hold) && p.jumpTime >= SUSTAIN_SECONDS; // first the jump, then the flight
        p.gliding = steered || canGlide(p, run.hold);
        if (p.tumble) p.rot += (TIP - p.rot) * Math.min(1, 10 * dt);
        else if (steered) steer(p, run.aim, dt, ground(p.x) - p.y, Math.atan(slope(p.x)), WINGS.speed * run.pace, fastest);
        else if (p.gliding) glide(p, dt, run.pace);
        else {
            const way = Math.max(NOSE.up, Math.min(NOSE.down, Math.atan2(p.vy, Math.max(p.vx, 1)))), off = angle(way - p.rot), most = NOSE.turn * dt;
            p.rot += Math.abs(off) < most ? off : Math.sign(off) * most;
        }
        if (!p.gliding) p.vy += GRAVITY * (p.vy > 0 && !p.tumble ? WINGS.fall : 1) * dt; // on the way down its half open wings carry it
        if (p.strength <= 0 && !p.tumble) p.vy = Math.min(p.vy, WINGS.tired); // tired wings still carry a little: it sinks, it does not drop
        p.x += p.vx * dt; p.y += p.vy * dt; p.airTime += dt;
        if (inChasm(track, lane(), p.x) && p.y > rimAt(track, lane(), p.x) + 45) { // into a chasm: back on the far rim
            for (const c of track.chasms) if (p.x > c.a && p.x < c.b && (c.lane === 2 || c.lane === lane())) p.x = c.b + 14;
            Object.assign(p, { ground: true, gliding: false, tumble: false, y: ground(p.x), rot: Math.atan(slope(p.x)), s: slowest * 0.35, stun: 0.8 });
            stumble(run, 'Hoppla! Über die Lücke musst du springen oder fliegen.');
        } else if (p.y >= ground(p.x)) { // touchdown, always on the belly
            const landing = Math.atan(slope(p.x));
            const along = p.vx * Math.cos(landing) + p.vy * Math.sin(landing);
            Object.assign(p, { ground: true, gliding: false, settle: p.airTime > FLIGHT ? SETTLE : 0, y: ground(p.x), rot: landing, s: Math.min(fastest * 1.4, Math.max(along, slowest * 0.5)) });
            if (p.tumble) Object.assign(p, { tumble: false, s: slowest * 0.35, stun: 0.4 });
        }
    }

    const py = p.y - (p.walking ? WALK.chest : BELLY.chest);
    for (const e of track.ents) {
        const dx = e.x - p.x;
        if (dx > 60 || dx < -60) continue;
        const same = Math.abs(p.d - e.lane) < 0.5 || splitAt(track, e.x) < 0.3;
        if (e.type === 'num' || e.type === 'coin') {
            if (e.taken || !same) continue;
            const dy = rimAt(track, e.lane, e.x) - e.h - py, radius = e.type === 'coin' ? 20 : e.good ? GOOD_REACH : p.ground ? BAD_REACH : BAD_IN_AIR;
            if (dx * dx + dy * dy >= radius * radius) continue;
            if (e.type === 'num') collect(run, e);
            else { e.taken = true; run.coins += 1; run.points += COIN_POINTS; }
        } else if (e.type === 'rock') {
            if (e.hit || p.tumble || Math.abs(dx) >= 22 || !same || ground(p.x) - p.y >= 26) continue;
            e.hit = true; // thrown forward, rolling until the next touchdown
            p.vx = Math.max(90, p.s * 0.45); p.vy = -230;
            leaveGround(p);
            Object.assign(p, { tumble: true, stun: 1 });
            stumble(run, 'Hoppla, ein Stein! Spring drüber.');
        } else if (e.type === 'gate' && !e.passed && dx <= 0) {
            e.passed = true;
            run.points += CHECKPOINT_POINTS;
        }
    }
    run.t += dt;
    if (p.x >= run.length) run.done = true;
}

/** Moves the ride on by `seconds` in fixed small steps. */
export function advance(run, seconds) {
    run.rest += seconds;
    while (run.rest >= STEP && !run.done) { step(run, STEP); run.rest -= STEP; }
    extendTrack(run.track, run.rider.x);
}
