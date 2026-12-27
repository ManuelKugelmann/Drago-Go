// A round of "Funkenfluss". Pure: no DOM, time comes in as seconds, chance from the injected `random`.
// The valley has three lanes. In each the grey comes down and pushes its stretch of the line towards the magic sun; the
// river of sparks flows up the lane the child points to and pushes it back, or into a gate. Two things can happen at
// the ends, and both are gentle:
//   a line at the source – the sparks get through and tickle the sleeping grey; enough of them wake it, the round is won;
//   a line at the sun – fluff lands on the sun. It gets tired and the river thinner, never by more than TIRED.most,
//   and it wakes again when the fluff is pushed away for a moment, or at once with a right gate.
// The gates are sluices: two to five of them stand in one row across the valley, with an opening between them where the
// river is when they come. Through it the river goes on flowing, and as long as it does the grey only holds: it sends
// against the river what the river brings and nothing else, so no line moves and the grey is not woken – reading is
// free, and brings nothing either. The river fills the sluice it is led into for as long as the finger stays –
// every spark in it is missing in the lanes meanwhile –, and one that it leaves runs empty again. The sluice that is
// full first is the answer. The right one gives back three times what went
// in – the river swells for a moment: fanned out over all lanes when one of them needs help, as a strong narrow beam
// the child leads otherwise (GATE_GIFTS) – and lets the river itself grow for the rest of the round; a wrong one lets
// the sparks trickle on.
// The dragon has a power of its own (EMBER_POWERS): right gates make it ready, the child sets it off when it likes.
// A round in which it is never used runs exactly as one without it.
// Without right gates the river holds one lane and never gets through: nothing is ever lost for good, there is no
// clock to fear, and no way to wake the grey without the gates.
import { EMBER, FLUFF, CLOUD, PACKETS, LANES, blow, createFlow, laneLine, laneOf, laneX, lift, moveFlow, rain, redirect, send } from './flow.js';
import { fewer, levelFor, newGates } from './rules.js';
import { OPENING, gateAt, rowPlan } from './row.js';
import { MOST, howMany } from '../how-many.js';
import { EMBER_POWERS, GATE_GIFTS, POWER_NEEDS, SPREAD_WHEN, STREAK_BONUS, STREAK_MOST } from '../../data/ember.js';
import { integer } from '../../tasks/chance.js';
import { createFresh } from '../fresh.js';
import { toRead } from '../../pause.js';

export const STEP = 1 / 60;
export const ASKED = 12; // sets of gates a round has at the most; a child that knows most of them wakes the grey with eight
const FILLING = 2; // seconds of the whole river that a gate takes in; a grown river finds larger gates
const EMPTIES = 1.5; // seconds in which a full gate runs empty once the river has left it
export const GATE_WAIT = 0.6; // seconds new gates take nothing: the finger that was leading the river does not answer
const ARM = 0.05; // so far (valley widths) the river has to be led from where it pointed when the gates came, to count as led
const RESTED = 0.35; // seconds without a move after which a finger that was sweeping when the gates came has paused
export const START_LINE = 0.3;
const PATIENCE = 90; // seconds one set of gates stands before its answer is shown and the next one comes
const WAITED = 2 * PATIENCE; // seconds without a touch, two whole sets of gates, after which the child is not there

const RIVER = { flow: 10, packets: 26, speed: 0.95, spread: 0.028, grows: 0.24 }; // sparks and packets a second; grows: with every right gate
// Fluff a second down one lane: 'low' where its line stands at the sun, 'high' where it stands at the source.
// packets: a second, in all lanes together.
const GREY = { low: 2, high: 12.7, packets: 15, speed: 0.3 };
const GAIN = 0.0024; // how far one spark moves the whole line; the line of its own lane LANES times as far
// sparks that have to get through to the source to wake the grey: so many that a round has eight sets of gates to work out for a child that
// knows most, and one that knows seven in ten still wins more often than not (tests/games-ember-knows.test.mjs)
export const SOURCE = { wake: 348 };
// each: how tired one piece of fluff makes the sun; most: the river never loses more than this share;
// rests: how fast it wakes again (a second) once no fluff has landed for 'after' seconds; says: from here on it is told
export const TIRED = { each: 0.02, most: 0.5, rests: 0.12, after: 1, says: 0.12 };
const BEND = 0.24; // up to this height the river bends over to its lane
const NARROWS = OPENING / 7; // how far the river sways and how broad it is strewn while it flows between the gates: it stays clear of their posts
const CLOUD_CAUGHT = 0.15; // share of a cloud that is left when the river meets it
const CLOUD_PACKETS = 7, CLOUD_SPEED = 0.19, CLOUD_CALM = 4; // calm: seconds without clouds while new gates are read
const GIFT_PACKETS = 40; // a second, out of an open gate
const TRICKLE = { share: 0.4, speed: 0.45, seconds: 2.4 }; // what comes out of a wrong gate
// seconds until the next gates: the time to look after the lanes; after a wrong one the solution is read, or how one gets to it:
// a long line gets the time it takes to read (pause.js) and a look at the valley. The next question is only seen when they stand
const PAUSE = { start: 3.2, right: 4, wrong: 6, look: 1 };
export const POWER_WAIT = 0.6; // seconds the power takes no tap after it became ready: a finger on its way to the lane does not set it off
const TURN = 1.7; // how fast the river follows the finger (valley widths a second)

/** Where the row of gates stands: its height in the valley, and from where to where it reaches across it. */
export const ROW = { y: 0.34, left: 0.02, right: 0.98 };

/**
 * row: where the gates stand on this screen (layout.js moves them a little on a low one). most: how many gates have room side by side,
 * or for the opening in each lane (roomFor in row.js); the screen sets round.most anew when its size changes.
 * power: the kind of the dragon (a key of EMBER_POWERS); without it there is no power in this round.
 */
export function createRound({ subject, grade, random, closed, fresh = createFresh(), hold = false, row = ROW, most = MOST, power }) {
    const room = [most].flat();
    const round = {
        subject, grade, random, closed, fresh, level: levelFor(grade), row: { ...row },
        counts: howMany(random, ASKED), // how many gates each set of the round has, where all of them have room
        most: Array.from({ length: LANES }, (_, lane) => room[lane] ?? room[0]), // how many have room beside the opening in each lane
        flow: createFlow(START_LINE), t: 0, rest: 0, untouched: 0,
        woken: 0, wokenSaid: 0, // sparks that got through to the source; thirds of the way that were told
        tired: 0, calm: 0, sleepy: false, // how tired the sun is (0 .. TIRED.most), seconds since fluff landed, whether it was told
        aim: 0.5, wish: 0.5, steered: -1, feeding: -1, // where the river goes and where the child wants it; the gate it fills just now
        right: 0, wrong: 0, skipped: 0, streak: 0, asked: 0,
        gates: null, // { question, texts, right, solution, lane, takes, charge, stands, led, armed, rested, from } while a set stands; lane: where the opening between them is
        shown: null, // { texts, right, picked } of the last set, until the next one comes
        next: hold ? Infinity : PAUSE.start, // seconds until the next gates; held until the child has moved the river once
        gift: null, // what a gate has given and the river carries on top just now
        // the dragon's power: right gates since the last one, whether it waits for a tap and since when, whether it was tapped and
        // waits for the gates to go, seconds it still lasts, the lane it holds, how often it was used, which one works
        // in this step, the river's packets it has led
        power: { kind: EMBER_POWERS[power] ? power : null, earned: 0, ready: false, lit: -Infinity, wanted: false, left: 0, lane: -1, used: 0, now: null, sent: 0, part: 0 },
        cloud: { in: random() * 3 + 5, left: 0, x: 0.5, gap: 0 },
        ember: 0, fluff: 0, fluffs: 0, // parts of the next packet; packets of fluff so far
        done: false, won: false, ending: null,
        notes: [], // { type, ... } for the screen; it empties the list
        rules: null, // what the flow has to know, made once
        full: -1, // the gate that was filled in this step
    };
    round.rules = {
        gain: GAIN, caught: CLOUD_CAUGHT,
        onGate(gate, amount) {
            if (!round.gates || gate !== round.feeding) return; // what arrives where the river has left
            round.gates.charge[gate] += amount;
            if (round.gates.charge[gate] >= round.gates.takes) round.full = gate;
        },
    };
    return round;
}

const note = (round, type, extra) => round.notes.push({ type, ...extra });

// ---- what the child does ----

/**
 * Sends the river to x (0..1): up its lane, through the opening, or into the gate that stands there. fresh: a finger that just came down, or a
 * key. Gates take the river once it was led on purpose: by such a touch, or away from where the finger rested after they
 * came (one that was sweeping across the lanes has to pause first) – and only as long as it stays on the screen (release).
 */
export function steer(round, x, fresh = false) {
    round.untouched = 0;
    round.wish = Math.min(0.96, Math.max(0.04, x));
    if (round.next === Infinity) round.next = PAUSE.start;
    const { gates } = round;
    round.steered = round.t;
    if (!gates) return;
    if (fresh) Object.assign(gates, { led: true, rested: true });
    else if (!gates.rested) gates.from = round.wish; // still the sweep it was making when the gates came
    else if (Math.abs(round.wish - gates.from) > ARM) gates.led = true;
}

/** The finger has left the screen: no gate takes the river any more, it flows through the opening again, and what was in a gate runs out. */
export function release(round) {
    if (round.gates) Object.assign(round.gates, { led: false, armed: false, rested: true, from: round.wish });
}

// Where the gates stand just now (row.js). Only while gates stand.
const planOf = ({ row, gates }) => rowPlan(row, gates.texts.length, gates.lane);
/** The middle of the opening between the gates. Only while gates stand. */
export const openingX = (round) => laneX(round.gates.lane);

/** The gate that stands at x, -1 in the opening; and where the middle of a gate is. Only while gates stand. */
export const sluiceOf = (round, x) => gateAt(planOf(round), x);
export function sluiceX(round, gate) {
    const { left, right } = planOf(round).gates[gate];
    return (left + right) / 2;
}

/**
 * Sets off the dragon's power, if it is ready. It belongs to the lanes: while gates stand it waits, starts when they
 * have gone, and its seconds stand still whenever new ones come – so it is worth the same whenever it is tapped, and
 * a task is read in peace. -> whether the tap counted
 */
export function usePower(round) {
    const { power } = round;
    if (!power.ready || round.done || round.t - power.lit < POWER_WAIT) return false;
    Object.assign(power, { ready: false, earned: 0, wanted: true, used: power.used + 1 });
    round.untouched = 0;
    return true;
}

function startPower(round) {
    const { power } = round;
    Object.assign(power, { wanted: false, left: EMBER_POWERS[power.kind].seconds, lane: power.kind === 'sky' ? lowest(round.flow) : laneOf(round.aim), part: 0 });
    if (power.kind === 'desert') {
        blow(round.flow);
        round.cloud.left = 0;
    }
    if (power.kind === 'mountain') wakeSun(round, TIRED.most);
    note(round, 'power', { kind: power.kind, lane: power.lane });
}

// The lane whose line stands nearest to the sun.
function lowest(flow) {
    let lane = 0;
    for (let other = 1; other < LANES; other++) if (laneLine(flow, other) < laneLine(flow, lane)) lane = other;
    return lane;
}

// sky: stars fall on the line of the power's lane, beside the river that goes on where the child leads it.
function starRain(round, dt) {
    const { power } = round, { rate, drops } = EMBER_POWERS.sky;
    power.part += drops * dt;
    for (; power.part >= 1; power.part -= 1) rain(round.flow, laneX(power.lane) + sway(round) * 0.11, (riverFlow(round) * rate) / drops, GAIN);
}

// A right gate brings the power nearer; one that waits for its tap is not earned twice.
function earn(round) {
    const { power } = round;
    if (!power.kind || power.ready) return;
    power.earned += 1;
    if (power.earned < POWER_NEEDS) return;
    power.ready = true;
    power.lit = round.t;
    note(round, 'ready');
}

// Which power works in this step, and what is left of it: none while gates stand.
function runPower(round, dt) {
    const { power } = round;
    power.now = null;
    if (round.gates) return;
    if (power.wanted) startPower(round);
    if (power.left <= 0) return;
    power.now = power.kind;
    power.left -= dt;
    if (power.left <= 0) note(round, 'spent');
}

// ---- the course of a round ----

function openGates(round) {
    const { subject, grade, random, fresh, closed } = round;
    const lane = laneOf(round.wish); // the opening is where the child leads the river: a finger that rests is never under a gate
    const { question, gates, right, solution, why, chapter } = newGates({ subject, grade, random, fresh, closed, many: fewer(round.counts, round.most[lane])[round.asked] });
    round.asked += 1;
    round.shown = null;
    round.gates = {
        question, texts: gates, right, solution, why, chapter, lane, stands: 0, led: false, armed: false, rested: false, from: round.wish,
        takes: riverFlow(round) * FILLING, charge: new Float32Array(MOST), // sparks a gate takes, and has taken
    };
    round.cloud.in = Math.max(round.cloud.in, CLOUD_CALM);
    note(round, 'gates');
}

function closeGates(round, type, picked) {
    const { texts, right, solution, why, chapter, lane } = round.gates;
    round.shown = { texts, right, picked, lane };
    round.gates = null;
    round.feeding = -1;
    round.next = type === 'right' ? PAUSE.right : Math.max(PAUSE.wrong, toRead(why ?? solution) / 1000 + PAUSE.look);
    round[type] += 1;
    round.streak = type === 'right' ? round.streak + 1 : 0;
    // sparks on their way to a gate that is gone fly to the line
    for (let i = 0; i < round.flow.top; i++) if (round.flow.kind[i] === EMBER && round.flow.gate[i] >= 0) redirect(round.flow, i, round.aim);
    note(round, type, { solution, why, chapter, picked, streak: round.streak });
}

function openGate(round, gate) {
    const { right, takes } = round.gates;
    if (gate === right) {
        const id = giftFor(round), gift = GATE_GIFTS[id];
        wakeSun(round, TIRED.most); // a right gate wakes the sun at once
        const times = gift.times + STREAK_BONUS * Math.min(STREAK_MOST, round.streak);
        round.gift = { left: gift.seconds, rate: (takes * times) / gift.seconds, width: gift.width, speed: gift.speed, part: 0, id };
        closeGates(round, 'right', gate);
        round.notes.at(-1).gift = { id, label: gift.label };
        earn(round);
    } else {
        round.gift = { left: TRICKLE.seconds, rate: (takes * TRICKLE.share) / TRICKLE.seconds, width: 0.12, speed: TRICKLE.speed, part: 0, id: 'trickle' };
        closeGates(round, 'wrong', gate);
    }
}

/** What a right gate would give now: 'spread' while a lane needs help, 'focus' when all of them are safe. */
export function giftFor(round) {
    if (round.tired > SPREAD_WHEN.tired) return 'spread';
    for (let lane = 0; lane < LANES; lane++) if (laneLine(round.flow, lane) < SPREAD_WHEN.line) return 'spread';
    return 'focus';
}

function end(round, won, ending) {
    Object.assign(round, { done: true, won, ending, gates: null, shown: null });
    note(round, 'end', { won });
}

// ---- what flows ----

/** How many sparks a second the river carries: more with every right gate, fewer while the sun is tired. */
export const riverFlow = (round) => RIVER.flow * (1 + RIVER.grows * round.right) * (1 - round.tired);

/** Whether the grey only holds: while gates stand and the river is in none of them, and before the very first touch. Thinking takes nothing away. */
export const holding = (round) => round.next === Infinity || Boolean(round.gates && round.feeding < 0);

/** How much fluff a second comes down one lane: the nearer its line is to the source, the more. */
export const greyFlow = (round, lane) => GREY.low + (GREY.high - GREY.low) * laneLine(round.flow, lane);

// The sun wakes by this much; the screen is told when it is fresh again.
function wakeSun(round, by) {
    round.tired = Math.max(0, round.tired - by);
    if (!round.sleepy || round.tired > TIRED.says / 3) return;
    round.sleepy = false;
    note(round, 'rested');
}

// What got past the line in this step: sparks tickle the grey, fluff makes the sun tired.
function ends(round, dt) {
    const { through, landed } = round.flow;
    let sparks = 0, fluff = 0;
    for (let lane = 0; lane < LANES; lane++) { sparks += through[lane]; fluff += landed[lane]; }
    if (sparks) {
        round.woken += sparks;
        const thirds = Math.min(2, Math.floor((round.woken / SOURCE.wake) * 3));
        if (thirds > round.wokenSaid) {
            round.wokenSaid = thirds;
            note(round, 'woke', { thirds });
        }
    }
    if (holding(round)) return; // while the child reads, the sun neither gets more tired nor rests
    if (fluff) {
        round.tired = Math.min(TIRED.most, round.tired + fluff * TIRED.each);
        round.calm = 0;
        if (round.sleepy || round.tired < TIRED.says) return;
        round.sleepy = true;
        note(round, 'tired');
        return;
    }
    round.calm += dt;
    if (round.calm > TIRED.after) wakeSun(round, TIRED.rests * dt);
}

const packet = { kind: EMBER, x: 0, y: 0, toX: 0, toY: 0, turnY: 0, speed: 0, amount: 0, gate: -1, spread: 0, now: 0 }; // filled anew for each one
const sway = (round) => round.random() * 2 - 1;

function launch(round, kind, amount, spread, speed) {
    packet.kind = kind;
    packet.amount = amount;
    packet.spread = spread;
    packet.speed = speed;
    packet.now = round.t;
    send(round.flow, packet);
}

function from(x, y) {
    packet.x = x;
    packet.y = y;
}

/** After from(): the height where it turns aside is where it starts, if nothing else is said. */
function to(x, y, gate = -1, turnY = packet.y) {
    packet.toX = x;
    packet.toY = y;
    packet.turnY = turnY;
    packet.gate = gate;
}

function flowRiver(round, dt) {
    round.ember += RIVER.packets * dt;
    for (; round.ember >= 1; round.ember -= 1) {
        const spread = RIVER.spread * (1 + 0.08 * round.right), gate = round.feeding, place = gate >= 0 ? round.row : null;
        from(0.5 + sway(round) * 0.012, 0);
        const strong = round.gates ? 1 : EMBER_POWERS[round.power.now]?.times ?? 1; // fire and water: more in the lanes
        // through the grey too: the row is always in reach. Into the gate the river is led to, else through the opening between them
        if (place) to(intoGate(round, gate, round.aim + sway(round) * spread), place.y, gate);
        else if (round.gates) to(openingX(round) + sway(round) * NARROWS, Math.min(BEND, round.row.y - 0.05)); // in its lane before it reaches the row
        else if (round.power.now === 'water') to(laneX(round.power.sent++ % LANES) + sway(round) * spread * 1.4, BEND); // up every lane in turn
        else if (round.gift?.id === 'spread') to(0.5 + sway(round) * round.gift.width, BEND); // fanned out, the river goes with its gift
        else to(round.aim + sway(round) * spread * 1.4, BEND);
        launch(round, EMBER, (riverFlow(round) / RIVER.packets) * strong, round.gates && !place ? Math.min(spread, NARROWS) : spread, RIVER.speed * (place ? 0.8 : 1));
    }
    const { gift } = round;
    if (!gift) return;
    gift.part += Math.min(dt, gift.left) * GIFT_PACKETS;
    for (; gift.part >= 1; gift.part -= 1) {
        from(0.5 + sway(round) * 0.03, 0); // what a gate gives comes out of the sun, with the river
        to(Math.min(0.97, Math.max(0.03, (gift.id === 'spread' ? 0.5 : round.aim) + sway(round) * gift.width)), BEND);
        launch(round, EMBER, gift.rate / GIFT_PACKETS, 0.02 + gift.width * 0.2, RIVER.speed * gift.speed);
    }
    gift.left -= dt;
    if (gift.left <= 0) round.gift = null;
}

// Where a spark aimed at x arrives in a gate: inside its opening.
function intoGate(round, gate, x) {
    const { left, right } = planOf(round).gates[gate], middle = (left + right) / 2, room = (right - left) * 0.35;
    return Math.min(middle + room, Math.max(middle - room, x));
}

/** Fluff comes down its lane (the picture lets it drift out of the source). */
function fall(round, kind, x, amount, speed) {
    from(x, 1.03);
    to(x, 0.9);
    launch(round, kind, amount, 0.03, speed);
}

// The lane whose fluff a power holds back in this step: LANES for all of them, -1 for none.
const heldBack = ({ power }) => (power.now === 'ice' || power.now === 'desert' ? LANES : power.now === 'forest' ? power.lane : -1);

function flowGrey(round, dt) {
    const { random, cloud } = round, held = holding(round), each = GREY.packets / LANES, back = heldBack(round);
    round.fluff += GREY.packets * dt;
    for (; round.fluff >= 1; round.fluff -= 1) {
        const lane = round.fluffs++ % LANES, place = random(), speed = GREY.speed * (0.85 + random() * 0.3);
        if (back === LANES || back === lane) continue;
        // while the grey only holds, it sends against the river what the river brings, and empty fluff everywhere else
        if (held && lane === 0) fall(round, FLUFF, Math.min(0.98, Math.max(0.02, (round.gates ? openingX(round) : round.aim) + (place - 0.5) * 0.08)), riverFlow(round) / each, speed);
        else fall(round, FLUFF, (lane + 0.06 + place * 0.88) / LANES, held ? 0 : greyFlow(round, lane) / each, speed);
    }
    // a thick cloud every now and then, down one of the lanes; none while the child is reading
    cloud.in -= dt;
    if (cloud.in <= 0 && !cloud.left && !held && round.t > 5) {
        cloud.left = CLOUD_PACKETS;
        cloud.x = laneX(integer(random, 0, LANES - 1));
        cloud.gap = 0;
        cloud.in = round.level.clouds.every * (0.75 + random() * 0.5);
        note(round, 'cloud', { x: cloud.x });
    }
    if (!cloud.left || back === LANES || back === laneOf(cloud.x)) return; // a cloud waits with the fluff
    cloud.gap -= dt;
    if (cloud.gap > 0) return;
    cloud.gap = 0.07;
    cloud.left -= 1;
    fall(round, CLOUD, cloud.x + sway(round) * 0.06, round.level.clouds.size / CLOUD_PACKETS, CLOUD_SPEED);
}

// Which gate the river fills in this step; the others run empty again.
function fillGates(round, dt) {
    const { gates } = round;
    if (gates && !gates.rested && round.t - round.steered >= RESTED) gates.rested = true;
    if (gates?.led && gates.stands > GATE_WAIT) gates.armed = true; // a finger that came down in their first moment counts once it is over
    round.feeding = gates?.armed ? sluiceOf(round, round.aim) : -1;
    if (!gates) return;
    const out = (gates.takes / EMPTIES) * dt;
    for (let gate = 0; gate < gates.texts.length; gate++) if (gate !== round.feeding && gates.charge[gate] > 0) gates.charge[gate] = Math.max(0, gates.charge[gate] - out);
}

function step(round, dt) {
    round.t += dt;
    round.untouched += dt;
    const turn = TURN * dt;
    round.aim += Math.min(turn, Math.max(-turn, round.wish - round.aim));
    fillGates(round, dt);
    runPower(round, dt);
    flowRiver(round, dt);
    flowGrey(round, dt);
    round.full = -1;
    round.rules.frozen = round.power.now === 'ice' ? LANES : round.power.now === 'forest' ? round.power.lane : -1;
    const { caught, dents } = moveFlow(round.flow, dt, round.rules);
    if (round.power.now === 'mountain') lift(round.flow, EMBER_POWERS.mountain.least);
    if (round.power.now === 'sky') starRain(round, dt);
    if (caught) note(round, 'caught');
    if (dents) note(round, 'dent');
    ends(round, dt);
    if (round.full >= 0) openGate(round, round.full);

    if (round.woken >= SOURCE.wake) return end(round, true, 'won');
    if (round.gates) {
        round.gates.stands += dt;
        if (round.gates.stands > PATIENCE) closeGates(round, 'skipped', -1);
        return;
    }
    round.next -= dt;
    if (round.untouched > WAITED) return end(round, false, 'waited');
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
