// A round of "Funkenfluss". Pure: no DOM, time comes in as seconds, chance from the injected `random`.
// The river of sparks flows from the magic sun to where the child points: to the line where it meets the grey, or into a
// gate. A gate has to be filled; every spark in it is missing at the line meanwhile. The right gate gives back three
// times what went in and lets the river itself grow for the rest of the round; a wrong one lets the sparks trickle on.
// Without a right gate the two rivers hold each other near the start: nothing is ever lost for good, there is no clock
// to fear, and no way to the source without the gates.
import { EMBER, FLUFF, CLOUD, PACKETS, LINE_LOW, createFlow, lineAt, meanLine, moveFlow, redirect, send } from './flow.js';
import { GATES, levelFor, newGates } from './rules.js';
import { GATE_GIFTS, STREAK_BONUS, STREAK_MOST } from '../../data/ember.js';
import { integer, pick } from '../../tasks/chance.js';

export const STEP = 1 / 60;
export const ASKED = 9; // sets of gates a round has
export const FILLING = 2; // seconds of the whole river that a gate takes in; a grown river finds larger gates
export const START_LINE = 0.3;
const WAITED = 45; // seconds without a touch after which the round ends: the child is not there
const PATIENCE = 60; // seconds one set of gates stands before the next one comes

const RIVER = { flow: 10, packets: 26, speed: 0.95, spread: 0.028, grows: 0.24 }; // sparks and packets a second; grows: with every right gate
const GREY = { flow: 10, thicker: 60, least: 3, packets: 24, speed: 0.5 }; // flow: where a round starts; thicker: so much more all the way up at the source
const GAIN = 0.0024; // how far one spark moves the whole line
const CLOUD_CAUGHT = 0.15; // share of a cloud that is left when the river meets it
const CLOUD_PACKETS = 7, CLOUD_SPEED = 0.26, CLOUD_CALM = 4; // calm: seconds without clouds while new gates are read
const TRICKLE = { share: 0.4, speed: 0.45, seconds: 2.4 }; // what comes out of a wrong gate
const PAUSE = { start: 3.2, right: 3.6, wrong: 4.2 }; // seconds until the next gates
const TURN = 1.7; // how fast the river follows the finger (valley widths a second)
const HOME_REACH = 0.09; // the source: this far to both sides of the middle the line has to arrive

/** Where gates hang: beside the free middle, one on one side and two on the other. */
export const GATE_PLACES = [
    [{ side: -1, y: 0.24 }, { side: 1, y: 0.13 }, { side: 1, y: 0.35 }],
    [{ side: -1, y: 0.13 }, { side: -1, y: 0.35 }, { side: 1, y: 0.24 }],
];
export const GATE_X = 0.19; // from the edge

export function createRound({ subject, grade, random, closed, hold = false }) {
    return {
        subject, grade, random, closed, level: levelFor(grade),
        flow: createFlow(START_LINE), t: 0, rest: 0, untouched: 0,
        aim: 0.5, wish: 0.5, feeding: -1, // where the river goes and where the child wants it; the gate it flows into
        right: 0, wrong: 0, skipped: 0, streak: 0, asked: 0, recent: undefined,
        gates: null, // { question, texts, right, solution, places, takes, charge, stands } while a set stands
        shown: null, // { texts, right, picked, places } of the last set, until the next one comes
        next: hold ? Infinity : PAUSE.start, // seconds until the next gates; held until the child has moved the river once
        gift: null, // what flows out of a gate just now
        cloud: { in: random() * 3 + 5, left: 0, x: 0.5, gap: 0 },
        ember: 0, fluff: 0, // parts of the next packet
        best: START_LINE, done: false, won: false, ending: null,
        notes: [], // { type, ... } for the screen; it empties the list
    };
}

const note = (round, type, extra) => round.notes.push({ type, ...extra });

// ---- what the child does ----

/** Sends the river to the line at x (0..1). */
export function steer(round, x) {
    round.untouched = 0;
    round.feeding = -1;
    round.wish = Math.min(0.96, Math.max(0.04, x));
    if (round.next === Infinity) round.next = PAUSE.start;
}

/** Bends the river into a gate. */
export function feed(round, gate) {
    if (!round.gates || !(gate in round.gates.texts)) return;
    round.untouched = 0;
    round.feeding = gate;
}

// ---- the course of a round ----

function openGates(round) {
    const { question, gates, right, solution, recent } = newGates({ subject: round.subject, grade: round.grade, random: round.random, recent: round.recent, closed: round.closed });
    round.recent = recent;
    round.asked += 1;
    round.shown = null;
    round.gates = {
        question, texts: gates, right, solution, stands: 0,
        takes: riverFlow(round) * FILLING, charge: new Float32Array(GATES), // sparks a gate takes, and has taken
        places: pick(round.random, GATE_PLACES).map(({ side, y }) => ({ x: side < 0 ? GATE_X : 1 - GATE_X, y })),
    };
    round.cloud.in = Math.max(round.cloud.in, CLOUD_CALM);
    note(round, 'gates');
}

function closeGates(round, type, picked) {
    const { texts, right, places, solution } = round.gates;
    round.shown = { texts, right, places, picked };
    round.gates = null;
    round.feeding = -1;
    round.next = type === 'right' ? PAUSE.right : PAUSE.wrong;
    round[type] += 1;
    round.streak = type === 'right' ? round.streak + 1 : 0;
    // sparks on their way to a gate that is gone fly to the line
    for (let i = 0; i < round.flow.top; i++) if (round.flow.kind[i] === EMBER && round.flow.gate[i] >= 0) redirect(round.flow, i, round.aim);
    note(round, type, { solution, picked, streak: round.streak });
}

function openGate(round, gate) {
    const { right, places, takes } = round.gates;
    const from = places[gate];
    if (gate === right) {
        const gift = GATE_GIFTS[round.right % GATE_GIFTS.length];
        const times = gift.times + STREAK_BONUS * Math.min(STREAK_MOST, round.streak);
        round.gift = { ...from, left: gift.seconds, rate: (takes * times) / gift.seconds, width: gift.width, speed: gift.speed, part: 0, id: gift.id };
        closeGates(round, 'right', gate);
        round.notes.at(-1).gift = gift;
    } else {
        round.gift = { ...from, left: TRICKLE.seconds, rate: (takes * TRICKLE.share) / TRICKLE.seconds, width: 0.12, speed: TRICKLE.speed, part: 0, id: 'trickle' };
        closeGates(round, 'wrong', gate);
    }
}

function end(round, won, ending) {
    Object.assign(round, { done: true, won, ending, gates: null, shown: null });
    note(round, 'end', { won });
}

// ---- what flows ----

/** How many sparks a second the river carries, and how much fluff comes against it. */
export const riverFlow = (round) => RIVER.flow * (1 + RIVER.grows * round.right);
export function greyFlow(round) {
    const grey = Math.max(GREY.least, GREY.flow + GREY.thicker * (meanLine(round.flow) - START_LINE));
    // while the child reads and thinks the grey only holds the line: thinking takes nothing away
    return round.gates && round.feeding < 0 ? Math.min(grey, riverFlow(round)) : grey;
}

function flowRiver(round, dt) {
    const { flow, random } = round, sway = () => random() * 2 - 1;
    round.ember += RIVER.packets * dt;
    for (; round.ember >= 1; round.ember -= 1) {
        const amount = riverFlow(round) / RIVER.packets, spread = RIVER.spread * (1 + 0.08 * round.right);
        const base = { kind: EMBER, x: 0.5 + sway() * 0.012, y: 0, amount, spread, now: round.t };
        if (round.feeding >= 0) {
            const { x, y } = round.gates.places[round.feeding];
            // up the middle first, then over to the gate
            send(flow, { ...base, toX: x + sway() * 0.05, toY: y, speed: RIVER.speed * 0.8, gate: round.feeding });
        } else {
            send(flow, { ...base, toX: round.aim + sway() * spread * 1.4, toY: round.gates ? LINE_LOW + 0.2 : LINE_LOW, speed: RIVER.speed });
        }
    }
    const { gift } = round;
    if (!gift) return;
    gift.part += Math.min(dt, gift.left) * 40;
    for (; gift.part >= 1; gift.part -= 1) {
        const x = Math.min(0.97, Math.max(0.03, round.aim + sway() * gift.width));
        send(flow, { kind: EMBER, x: gift.x + sway() * 0.07, y: gift.y, toX: x, toY: LINE_LOW + 0.16, speed: RIVER.speed * gift.speed, amount: gift.rate / 40, spread: 0.02 + gift.width * 0.2, now: round.t });
    }
    gift.left -= dt;
    if (gift.left <= 0) round.gift = null;
}

function flowGrey(round, dt) {
    const { flow, random, cloud } = round;
    const fall = (kind, x, amount, speed) => send(flow, { kind, x: 0.5 + (x - 0.5) * 0.12, y: 1.02, toX: x, toY: Math.min(0.9, LINE_LOW + 0.3), speed, amount, spread: 0.03, now: round.t });
    round.fluff += GREY.packets * dt;
    for (; round.fluff >= 1; round.fluff -= 1) fall(FLUFF, 0.02 + random() * 0.96, greyFlow(round) / GREY.packets, GREY.speed * (0.85 + random() * 0.3));
    // a thick cloud every now and then, to one side or the middle; none while the child is reading new gates
    cloud.in -= dt;
    if (cloud.in <= 0 && !cloud.left && round.next !== Infinity && round.t > 5) {
        cloud.left = CLOUD_PACKETS;
        cloud.x = [0.2, 0.5, 0.8][integer(random, 0, 2)];
        cloud.gap = 0;
        cloud.in = round.level.clouds.every * (0.75 + random() * 0.5);
        note(round, 'cloud', { x: cloud.x });
    }
    if (!cloud.left) return;
    cloud.gap -= dt;
    if (cloud.gap > 0) return;
    cloud.gap = 0.07;
    cloud.left -= 1;
    fall(CLOUD, cloud.x + (random() * 2 - 1) * 0.06, round.level.clouds.size / CLOUD_PACKETS, CLOUD_SPEED);
}

function step(round, dt) {
    round.t += dt;
    round.untouched += dt;
    const turn = TURN * dt;
    round.aim += Math.min(turn, Math.max(-turn, round.wish - round.aim));
    flowRiver(round, dt);
    flowGrey(round, dt);
    let full = -1;
    const { caught, dents } = moveFlow(round.flow, dt, {
        gain: GAIN, caught: CLOUD_CAUGHT,
        onGate(gate, amount) {
            if (!round.gates) return;
            round.gates.charge[gate] += amount;
            if (round.gates.charge[gate] >= round.gates.takes) full = gate;
        },
    });
    if (caught) note(round, 'caught');
    if (dents) note(round, 'dent');
    if (full >= 0) openGate(round, full);

    round.best = Math.max(round.best, meanLine(round.flow));
    if (lineAt(round.flow, 0.5) >= 0.985 && lineAt(round.flow, 0.5 - HOME_REACH) >= 0.93 && lineAt(round.flow, 0.5 + HOME_REACH) >= 0.93) return end(round, true, 'won');
    if (round.untouched > WAITED) return end(round, false, 'waited');
    if (round.gates) {
        round.gates.stands += dt;
        if (round.gates.stands > PATIENCE) closeGates(round, 'skipped', -1);
        return;
    }
    round.next -= dt;
    if (round.next > 0) return;
    if (round.asked >= ASKED) end(round, false, 'again');
    else openGates(round);
}

/** Moves the round on by `seconds` in fixed small steps. */
export function advance(round, seconds) {
    round.rest += seconds;
    while (round.rest >= STEP - 1e-9 && !round.done) {
        step(round, STEP);
        round.rest -= STEP;
    }
}

/** Counts what is in the air, for the tests and the picture. */
export const flying = (round) => PACKETS - round.flow.left;
