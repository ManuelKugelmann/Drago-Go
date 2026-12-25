// Hands that play "Reihen-Rutsch": blind ones that press without looking, and children who know the row.
// For tests/games-ride.test.mjs and for measuring who wins. Each is play(run, hands) once a frame; hands: seeded chance.
import { press, tap, release, aim, chooseLane, thrust } from '../src/games/ride/sim.js';
import { rimAt, splitAt } from '../src/games/ride/track.js';

export const wild = (run, hands) => {
    const roll = hands();
    if (roll < 0.03) press(run);
    else if (roll < 0.06) release(run);
    else if (roll < 0.08) tap(run);
    else if (roll < 0.1) chooseLane(run, hands() < 0.5 ? 0 : 1);
    else if (roll < 0.11) thrust(run, hands() < 0.5 ? 1 : -1);
};
// taps all the time: jumps as soon as it may and beats its wings until they are tired
export const beater = (run, hands) => { if (hands() < 0.12) tap(run); };
// taps and holds without looking
export const flapper = (run, hands) => {
    const roll = hands();
    if (roll < 0.08) tap(run);
    else if (roll < 0.1) press(run);
    else if (roll < 0.13) release(run);
};
// keeps the finger down nearly all the time: jumps as soon as it lands and glides as long as the wings carry
export const holder = (run, hands) => { if (run.rider.ground && hands() < 0.05) press(run); };
// presses and lets go without looking
export const floaty = (run, hands) => {
    const roll = hands();
    if (roll < 0.04) press(run);
    else if (roll < 0.05) release(run);
    else if (roll < 0.06) chooseLane(run, hands() < 0.5 ? 0 : 1);
};
// a finger that lies somewhere on the picture, moves now and then and lifts now and then, without looking at a number
export const pointer = (run, hands) => {
    const p = run.rider, roll = hands();
    if (roll < 0.02) run.finger = { ahead: 80 + hands() * 380, up: -70 + hands() * 250 }; // put down anew: from under the dragon to high over it
    else if (roll < 0.03) { run.finger = null; release(run); }
    else if (roll < 0.035) chooseLane(run, hands() < 0.5 ? 0 : 1);
    if (!run.finger) return;
    aim(run, { x: p.x + run.finger.ahead, y: p.y - run.finger.up });
    if (!run.hold) press(run);
};
// a finger that always lies high in the sky: the dragon flies as long as its wings carry it
export const skyward = (run, hands) => {
    const p = run.rider;
    if (hands() < 0.01) { run.lifted = 30; release(run); }
    if (run.lifted > 0) { run.lifted -= 1; return; }
    aim(run, { x: p.x + 300, y: p.y - 150 });
    if (!run.hold) press(run);
};
export const BLIND = { wild, holder, floaty, beater, flapper, pointer, skyward };

// A child who knows the row and plays with taps: jumps over wrong numbers, rocks and gaps, reaches for right ones, reads the signpost.
// With `glides` it also stays in the air as long as no right number waits low ahead.
export const attentive = (glides) => (run) => {
    const p = run.rider, { track } = run;
    const low = (e) => e.type === 'num' && e.good && !e.taken && e.h < 60 && e.x - p.x > -20 && e.x - p.x < p.vx * 0.9 && (e.lane === p.lane || splitAt(track, e.x) < 0.3);
    run.held = Math.max(0, (run.held ?? 0) - 1); // frames the finger stays down for a number that hangs high
    if (!run.held && (!glides || p.ground || track.ents.some(low))) release(run);
    for (const e of track.ents) {
        if (e.type === 'sign') chooseLane(run, e.gate[0].good ? 0 : 1);
        const ahead = e.x - p.x;
        if (!p.ground || ahead < 0 || ahead > p.vx * 0.3 || (e.lane !== p.lane && splitAt(track, e.x) >= 0.3)) continue;
        if (e.type === 'rock' || (e.type === 'num' && !e.good && e.h < 60)) glides ? press(run) : tap(run);
        // a right number that hangs high: the finger stays down a moment; not for one with a wrong number under it, that is for a flier
        if (e.type === 'num' && e.good && e.h > 60 && !track.ents.some((under) => under.x === e.x && under.lane === e.lane && !under.good && under.h < e.h)) { press(run); run.held = 16; }
    }
    for (const c of track.chasms) if (p.ground && c.a > p.x && c.a - p.x < 40 && (c.lane === 2 || c.lane === p.lane)) press(run);
};

// A child who knows the row and leads the dragon with a finger: on the ground like the one above; for a right number that
// hangs in the air it puts the finger on it and keeps it there, past a wrong one it leads the dragon over or under it.
export const pilot = (run) => {
    const p = run.rider, { track } = run, chest = p.y - 20;
    const mine = (e) => e.lane === p.lane || splitAt(track, e.x) < 0.3;
    const numbers = track.ents.filter((e) => e.type === 'num' && !e.taken && mine(e) && e.x - p.x > -10).sort((a, b) => a.x - b.x);
    const place = (e) => ({ x: e.x, y: rimAt(track, e.lane, e.x) - e.h });
    for (const e of track.ents) if (e.type === 'sign') chooseLane(run, e.gate[0].good ? 0 : 1);
    const lead = (to) => { aim(run, to); if (!run.hold) press(run); };
    if (p.ground) {
        const reach = Math.max(34, p.vx * 0.5);
        const wanted = numbers.find((e) => e.good && e.h > 60 && e.x - p.x < reach);
        if (wanted) return lead(place(wanted));
        release(run);
        for (const e of track.ents) {
            const ahead = e.x - p.x;
            if (ahead < 0 || ahead > p.vx * 0.3 || !mine(e)) continue;
            if (e.type === 'rock' || (e.type === 'num' && !e.good && e.h < 60)) tap(run);
        }
        for (const c of track.chasms) if (c.a > p.x && c.a - p.x < 40 && (c.lane === 2 || c.lane === p.lane)) tap(run);
        return undefined;
    }
    if (p.strength < 0.12) return release(run);
    const next = numbers.find((e) => e.x - p.x < 420 && (e.good ? e.h > 60 : true)); // the next thing in the air that matters
    if (!next) return release(run);
    const at = place(next);
    if (next.good) return lead(at);
    // a wrong one ahead: is its right twin over or under it? else pass it on the side the dragon is on already
    const twin = numbers.find((e) => e.good && e.x === next.x);
    if (twin) return lead(place(twin));
    if (next.h < 60) return next.x - p.x < 140 ? lead({ x: next.x, y: at.y - 95 }) : release(run); // one on the ground: stay over it
    return lead({ x: next.x, y: at.y + (chest < at.y ? -85 : 85) });
};
