// The ride itself: the rider's physics, jumps, routes, and what happens when it meets something.
// Pure: no DOM, time comes in as seconds, chance from the injected `random`.
import { groundAt, slopeAt, laneOffset, inChasm, rimAt, splitAt, atFork, createTrack, extendTrack, CHASM_DEPTH, BUBBLE } from './track.js';
import { GLIDE, canGlide, glide } from './glide.js';
import { paceFor, explain, starPoints, COIN_POINTS, FLIP_POINTS, CHECKPOINT_POINTS } from './rules.js';

const TAU = Math.PI * 2;
const STEP = 1 / 120;
const SECONDS = 75; // about how long a round lasts
const GRAVITY = 900;
const BOARD = { drag: 0.0011, min: 150, max: 390, jump: 360, spin: 10 };
const BOOST_SECONDS = 2.5, SLOW_SECONDS = 2;
const JUMP_TAP = 0.82, SUSTAIN_SECONDS = 0.28, SUSTAIN_LIFT = 0.75; // short tap = low hop, long press = higher
const AIR_TAP_LIFT = 200, AIR_TAPS = 2;
const GOOD_REACH = BUBBLE + 8, BAD_REACH = BUBBLE - 6; // generous both ways: easy to catch a right number, easy to miss a wrong one
// A swipe right pushes, a swipe left brakes; both fade out on their own.
const THRUST = { seconds: 2.6, fastMax: 0.2, fastPush: 140, fastMin: 0.15, slowMax: 0.35, slowPush: 210, slowMin: 0.3 };

const angle = (a) => { a %= TAU; if (a > Math.PI) a -= TAU; if (a < -Math.PI) a += TAU; return a; };

export function createRun({ row, grade, random }) {
    const pace = paceFor(grade);
    const length = Math.round(SECONDS * BOARD.max * pace * 0.85);
    // a slower ride is shorter; numbers move a little closer so it still has enough of them
    const track = createTrack({ row, random, length, spacing: (1 + pace) / 2 });
    extendTrack(track, 0);
    return {
        row, pace, length, track, t: 0, rest: 0, points: 0, streak: 0, good: 0, bad: 0, coins: 0,
        boost: 0, slow: 0, shake: 0, hold: false, buffer: 0, done: false,
        notes: [], // { text, tone: 'good' | 'bad' } for the screen to show; it empties the list
        rider: { x: 0, y: groundAt(0), s: 220 * pace, vx: 0, vy: 0, ground: true, rot: 0, spun: 0, airTime: 0, lane: 0, d: 0, thrust: 0, stun: 0, hop: 0, flipLeft: 0, airTaps: 0, jumpTime: 9, tumble: false, glide: GLIDE.seconds, gliding: false },
    };
}

// Input. A press may be held; a tap is a press that is already over.
export function press(run) { run.hold = true; run.buffer = 0.14; }
export function tap(run) { run.buffer = 0.14; }
export function release(run) { run.hold = false; }
/** Picks the back (1) or front (0) route; only counts at a fork. */
export function chooseLane(run, lane) {
    const p = run.rider;
    if (run.done || p.lane === lane || !atFork(run.track, p.x)) return;
    p.lane = lane;
    p.hop = 1;
}
/** 1 = burst of speed, -1 = brake. */
export function thrust(run, direction) { if (!run.done) run.rider.thrust = direction; }

const note = (run, text, tone) => run.notes.push({ text, tone });

function leaveGround(p) {
    Object.assign(p, { ground: false, airTime: 0, spun: 0, flipLeft: 0, airTaps: 0, jumpTime: 9, glide: GLIDE.seconds });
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
    const ground = (x) => groundAt(x) + laneOffset(track, p.d, x) + (inChasm(track, lane(), x) ? CHASM_DEPTH : 0);
    const slope = (x) => slopeAt(x) + (laneOffset(track, p.d, x + 1) - laneOffset(track, p.d, x - 1)) / 2;
    const slowest = BOARD.min * run.pace, fastest = BOARD.max * run.pace;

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
    if (run.buffer > 0) run.buffer -= dt;

    if (p.ground) {
        const th = Math.atan(slope(p.x));
        p.s += (GRAVITY * Math.sin(th) * 0.55 + pushing - BOARD.drag * p.s * p.s) * dt;
        if (p.s > max) p.s = Math.max(max, p.s - 500 * dt);
        if (p.s < min) p.s = Math.min(min, p.s + 300 * dt);
        p.vx = p.s * Math.cos(th);
        p.vy = p.s * Math.sin(th);
        if (run.buffer > 0 && p.stun <= 0) {
            run.buffer = 0;
            p.vy -= BOARD.jump * JUMP_TAP;
            leaveGround(p);
            p.jumpTime = 0;
            // right before a chasm the jump always carries far enough
            for (const c of track.chasms) if (c.a > p.x && c.a - p.x < 110 && (c.lane === 2 || c.lane === p.lane)) p.vx = Math.max(p.vx, 235);
        } else {
            const nx = p.x + p.vx * dt;
            if (slope(nx) * p.vx > p.vy + GRAVITY * dt + 12 || inChasm(track, p.lane, nx)) leaveGround(p); // the ground drops away
            else { p.x = nx; p.y = ground(nx); p.rot = Math.atan(slope(nx)); }
        }
    }
    if (!p.ground) {
        const th = Math.atan(slope(p.x));
        if (run.hold && !p.tumble && p.jumpTime < SUSTAIN_SECONDS && p.vy < 0) p.vy -= GRAVITY * SUSTAIN_LIFT * dt;
        p.jumpTime += dt;
        // tap again in the air: extra lift and one flip
        if (run.buffer > 0 && !p.tumble && p.airTime > 0.05 && p.airTaps < AIR_TAPS && !(p.vy > 0 && ground(p.x) - p.y < 28)) {
            run.buffer = 0;
            p.airTaps += 1;
            p.jumpTime = 9;
            p.vy = Math.max(-BOARD.jump, Math.min(p.vy, 60) - AIR_TAP_LIFT);
            p.flipLeft += TAU;
        }
        p.gliding = canGlide(p, run.hold);
        if (p.tumble) p.rot += 13 * dt;
        else if (p.gliding) glide(p, dt, run.pace);
        else if (p.flipLeft > 0) {
            const turn = Math.min(BOARD.spin * dt, p.flipLeft);
            p.rot -= turn; p.spun += turn; p.flipLeft -= turn;
        } else {
            const off = angle(th - p.rot), most = 3 * dt;
            p.rot += Math.abs(off) < most ? off : Math.sign(off) * most;
        }
        if (!p.gliding) p.vy += GRAVITY * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.airTime += dt;
        if (inChasm(track, lane(), p.x) && p.y > rimAt(track, lane(), p.x) + 45) { // into a chasm: back on the far rim
            for (const c of track.chasms) if (p.x > c.a && p.x < c.b && (c.lane === 2 || c.lane === lane())) p.x = c.b + 14;
            Object.assign(p, { ground: true, gliding: false, tumble: false, flipLeft: 0, y: ground(p.x), rot: Math.atan(slope(p.x)), s: slowest * 0.35, stun: 0.8 });
            stumble(run, 'Hoppla! Über die Lücke musst du springen.');
        } else if (p.y >= ground(p.x)) { // touchdown
            const landing = Math.atan(slope(p.x));
            const flips = Math.floor((p.spun + 0.9) / TAU);
            const along = p.vx * Math.cos(landing) + p.vy * Math.sin(landing);
            const crooked = p.airTime > 0.2 && Math.abs(angle(p.rot - landing)) > 1.05;
            Object.assign(p, { ground: true, gliding: false, y: ground(p.x), rot: landing, s: Math.min(fastest * 1.4, Math.max(along, slowest * 0.5)) });
            if (p.tumble) Object.assign(p, { tumble: false, s: slowest * 0.35, stun: 0.4 });
            else if (crooked) { Object.assign(p, { s: slowest * 0.35, stun: 0.7 }); stumble(run, 'Hoppla, schief gelandet! Dreh den Salto fertig.'); }
            else if (flips > 0) {
                run.points += FLIP_POINTS * flips;
                run.boost = Math.max(run.boost, 1.2 * flips);
                note(run, `${flips > 1 ? 'Doppelter Salto' : 'Salto'}! ${FLIP_POINTS * flips} Punkte!`, 'good');
            }
        }
    }

    const py = p.y - 20;
    for (const e of track.ents) {
        const dx = e.x - p.x;
        if (dx > 60 || dx < -60) continue;
        const same = Math.abs(p.d - e.lane) < 0.5 || splitAt(track, e.x) < 0.3;
        if (e.type === 'num' || e.type === 'coin') {
            if (e.taken || !same) continue;
            const dy = rimAt(track, e.lane, e.x) - e.h - py, radius = e.type === 'coin' ? 20 : e.good ? GOOD_REACH : BAD_REACH;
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
