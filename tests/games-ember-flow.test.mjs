// "Funkenfluss": the two rivers, and whole rounds played by children who do nothing, move blindly, guess or know.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CLOUD, COLUMNS, EMBER, FLUFF, LANE, LANES, LINE_LOW, PACKETS, createFlow, laneLine, laneOf, laneX, lineAt, lineY, meanLine, moveFlow, send } from '../src/games/ember/flow.js';
import { ASKED, GATE_WAIT, POWER_WAIT, ROW, SOURCE, START_LINE, STEP, TIRED, advance, createRound, flying, giftFor, holding, release, riverFlow, sluiceOf, sluiceX, steer, usePower } from '../src/games/ember/sim.js';
import { EMBER_POWERS, EMBER_TEXT, POWER_NEEDS } from '../src/data/ember.js';
import { POWERS } from '../src/data/powers.js';
import { CATEGORIES } from '../src/data/dragons.js';
import { BEAM_HIGH, GATE_HIGH, gatesAcross, keptOnScreen, layoutOf, powerAt, rowOf, screenY, sluiceBoxes, valleyY } from '../src/games/ember/layout.js';
import { LEAST, MOST } from '../src/games/how-many.js';
import { OPENING } from '../src/games/ember/row.js';
import { fewer } from '../src/games/ember/rules.js';
import { LAST_LEVEL, createPace } from '../src/games/pace.js';
import { seeded } from './seeded.mjs';

const GRADES = Array.from({ length: 13 }, (_, index) => index + 1);
const share = (list, test) => list.filter(test).length / list.length;
const middle = (numbers) => [...numbers].sort((a, b) => a - b)[numbers.length >> 1];

const lines = (round) => Array.from({ length: LANES }, (_, lane) => laneLine(round.flow, lane));
const farthest = (round) => lines(round).reduce((best, line, lane, all) => (line > all[best] ? lane : best), 0);

/** Leads the river into a gate, as a finger does that comes down on it; new gates take nothing in their first moment. */
function feed(round, gate) {
    while (round.gates && round.gates.stands <= GATE_WAIT) advance(round, STEP);
    if (round.gates) steer(round, sluiceX(round, gate), true);
}

/**
 * Plays one round. kind: 'idle' never touches the screen; 'blind' drags about, over whatever is there; 'knows' reads and
 * leads the river into the right gate in `skill` of the sets ('guess': any of them). moves: 'sweeps' – a child that looks at the valley every
 * second or two, goes to a lane where the fluff has reached the sun, and otherwise leads the river and what a gate
 * gives up the lane that was farthest; 'still' – one that only ever taps gates.
 * power: the kind of its dragon; uses: 'at once' – it taps the power the moment it is ready, 'never' – it leaves it.
 */
function play(kind, { subject = 'math', grade = 3, seed = 1, skill = 0.85, moves = 'sweeps', prepare, watch, power, uses = 'at once' } = {}) {
    const chance = seeded(seed * 7919 + 11), round = createRound({ subject, grade, random: seeded(seed), power });
    prepare?.(round);
    let plan = null, wait = 0, look = 0, home = 1, most = 0, low = 1, peak = START_LINE, drop = 0, tired = 0;
    while (!round.done) {
        assert.ok(round.t < 900, 'a round comes to an end');
        if (uses === 'at once') usePower(round);
        if (kind === 'blind') {
            wait -= STEP;
            if (wait <= 0) {
                wait = 0.4 + chance() * 3;
                if (round.gates && chance() < 0.7) feed(round, Math.floor(chance() * round.gates.texts.length));
                else steer(round, chance());
            }
        } else if (kind === 'knows') {
            if (round.gates && !plan) {
                const all = round.gates.texts.map((_, gate) => gate), wrong = all.filter((gate) => gate !== round.gates.right), draw = chance(), other = chance();
                plan = { gate: skill === 'guess' ? all[Math.floor(draw * all.length)] : draw < skill ? round.gates.right : wrong[Math.floor(other * wrong.length)], at: round.t + 1.5 + round.gates.question.length * 0.06 + chance() * 4 };
            }
            if (!round.gates && plan) {
                plan = null;
                home = moves === 'still' ? 1 : farthest(round);
                steer(round, laneX(home));
                look = round.t + 1.6;
            }
            if (plan && round.t >= plan.at && round.feeding < 0) feed(round, plan.gate);
            if (moves === 'sweeps' && !round.gates && round.t >= look) {
                look = round.t + 0.8 + chance() * 1.4;
                const all = lines(round), lowest = all.indexOf(Math.min(...all));
                if (chance() < 0.85) steer(round, laneX(all[lowest] < 0.05 ? lowest : home) + (chance() - 0.5) * 0.1);
            }
        }
        round.notes.length = 0;
        advance(round, STEP);
        watch?.(round);
        const line = meanLine(round.flow);
        low = Math.min(low, line);
        most = Math.max(most, flying(round));
        peak = Math.max(peak, line);
        drop = Math.max(drop, peak - line);
        tired = Math.max(tired, round.tired);
    }
    return { won: round.won, t: round.t, right: round.right, asked: round.asked, ending: round.ending, most, low, drop, tired, river: riverFlow(round), line: meanLine(round.flow), used: round.power.used };
}
// other children in every grade and subject, but always the same ones
const many = (kind, count, options) => Array.from({ length: count }, (_, i) => play(kind, { ...options, seed: i + 1 + (options.grade ?? 0) * 1000 + (options.subject ?? '').length * 20000 }));

// ---- the flow ----

test('sparks and fluff cancel one for one', () => {
    const flow = createFlow(0.5), rules = { gain: 0.002, caught: 0.15, onGate() {} };
    for (let i = 0; i < 1200; i++) {
        const x = ((i * 7) % COLUMNS + 0.5) / COLUMNS;
        if (i % 6 === 0) {
            send(flow, { kind: EMBER, x: 0.5, y: 0, toX: x, toY: LINE_LOW, speed: 0.9, amount: 1 });
            send(flow, { kind: FLUFF, x: 0.5, y: 1, toX: x, toY: 0.7, speed: 0.5, amount: 1 });
        }
        moveFlow(flow, STEP, rules);
    }
    for (let i = 0; i < 300; i++) moveFlow(flow, STEP, rules);
    assert.equal(flow.left, PACKETS, 'everything has landed');
    assert.ok(Math.abs(meanLine(flow) - 0.5) < 0.004, `the line is at ${meanLine(flow)}`);
    assert.equal(flow.hits, 400);
});

test('the stronger river moves the line, first where it arrives, and the line stays in the valley', () => {
    const pushed = createFlow(0.5), rules = { gain: 0.004, caught: 0.15, onGate() {} };
    for (let i = 0; i < 40; i++) {
        send(pushed, { kind: EMBER, x: 0.2, y: 0, toX: 0.2, toY: LINE_LOW, speed: 0.9, amount: 1 });
        for (let step = 0; step < 3; step++) moveFlow(pushed, STEP, rules);
    }
    assert.ok(lineAt(pushed, 0.2) > lineAt(pushed, 0.8) + 0.05);
    assert.deepEqual([laneLine(pushed, 1), laneLine(pushed, 2)], [0.5, 0.5], 'every lane has its own line');
    assert.ok(Math.max(...pushed.line.subarray(0, LANE)) - Math.min(...pushed.line.subarray(0, LANE)) < 0.05, 'inside a lane the line evens out');
    assert.ok(Math.abs(lineY(pushed, 0.2) - (LINE_LOW + lineAt(pushed, 0.2) * (1 - LINE_LOW))) < 1e-6);
    for (const kind of [EMBER, FLUFF]) {
        const flow = createFlow(0.5);
        for (let i = 0; i < 2000; i++) {
            send(flow, { kind, x: 0.5, y: kind === EMBER ? 0 : 1, toX: 0.5, toY: 0.7, speed: 0.9, amount: 5 });
            moveFlow(flow, STEP, { ...rules, gain: 0.02 });
        }
        assert.ok(flow.line.every((each) => each >= 0 && each <= 1));
    }
});

test('a cloud turns into light where the river meets it, and pushes a dent where nobody is', () => {
    const cloudAt = (withRiver) => {
        const flow = createFlow(0.5), rules = { gain: 0.004, caught: 0.15, onGate() {} };
        let caught = 0, dents = 0;
        send(flow, { kind: CLOUD, x: 0.5, y: 1, toX: 0.5, toY: 0.7, speed: 0.3, amount: 8 });
        for (let i = 0; i < 200; i++) {
            if (withRiver) send(flow, { kind: EMBER, x: 0.5, y: 0.3, toX: 0.5, toY: LINE_LOW, speed: 0.9, amount: 0.001 });
            const met = moveFlow(flow, STEP, rules);
            caught += met.caught;
            dents += met.dents;
        }
        return { caught, dents, line: meanLine(flow) };
    };
    const met = cloudAt(true), missed = cloudAt(false);
    assert.deepEqual([met.caught, met.dents, missed.caught, missed.dents], [1, 0, 0, 1]);
    assert.ok(0.5 - met.line < (0.5 - missed.line) * 0.2);
});

test('what is pushed past the source gets through, what is pushed past the sun lands on it, spark for spark', () => {
    const rules = { gain: 0.004, caught: 0.15, onGate() {} };
    for (const [kind, start, list] of [[EMBER, 0.9, 'through'], [FLUFF, 0.1, 'landed']]) {
        const flow = createFlow(start);
        let past = [0, 0, 0];
        for (let i = 0; i < 900; i++) {
            if (i < 300 && i % 3 === 0) send(flow, { kind, x: laneX(2), y: kind === EMBER ? 0 : 1, toX: laneX(2), toY: 0.5, speed: 0.9, amount: 1 });
            moveFlow(flow, STEP, rules);
            past = past.map((sum, lane) => sum + flow[list][lane]);
        }
        const moved = Math.abs(laneLine(flow, 2) - start) / (rules.gain * LANES); // sparks that moved the line of the lane
        assert.equal(laneLine(flow, 2), kind === EMBER ? 1 : 0);
        assert.ok(Math.abs(past[2] + moved - 100) < 0.01, `${list}: ${past[2]} past the line, ${moved} moved it`);
        assert.deepEqual([past[0], past[1], laneLine(flow, 0), laneLine(flow, 1)], [0, 0, Math.fround(start), Math.fround(start)], 'the other lanes have nothing to do with it');
        assert.deepEqual([...flow[kind === EMBER ? 'landed' : 'through']], [0, 0, 0]);
    }
    assert.deepEqual([laneOf(0.1), laneOf(0.5), laneOf(0.99), laneOf(laneX(2))], [0, 1, 2, 2]);
});

// ---- what the child does ----

test('the same round comes out of the same input, whatever the length of the frames', () => {
    const run = (frame) => {
        const round = createRound({ subject: 'math', grade: 4, random: seeded(8) });
        const at = (seconds) => { while (round.t < seconds - 1e-6) advance(round, Math.min(frame, seconds - round.t)); };
        at(5); steer(round, 0.3); at(7); feed(round, 1); at(12); steer(round, 0.6); at(20);
        return [...round.flow.line, round.right, round.wrong, round.asked, round.flow.hits];
    };
    assert.deepEqual(run(STEP), run(STEP));
    assert.deepEqual(run(STEP), run(STEP * 3));
});

test('a gate fills from the river that is led into it and runs empty when the river leaves it; nothing passes the row meanwhile', () => {
    const round = createRound({ subject: 'math', grade: 3, random: seeded(3) });
    while (!round.gates) advance(round, STEP);
    const gate = round.gates.right, other = (gate + 1) % round.gates.texts.length;
    advance(round, 3); // what was in the air has landed; the river stands at the row
    const line = meanLine(round.flow);
    advance(round, 6);
    assert.ok(Math.abs(meanLine(round.flow) - line) < 0.03, `nothing passes the row, and the grey only holds: ${line} -> ${meanLine(round.flow)}`);
    assert.deepEqual([round.feeding, ...round.gates.charge], [-1, 0, 0, 0, 0, 0], 'a river that was not led fills nothing');
    feed(round, gate);
    advance(round, 1.2);
    const half = round.gates.charge[gate];
    assert.ok(half > 0 && half < round.gates.takes);
    assert.equal(round.gates.charge[other], 0, 'the river fills no gate it was not led into');
    feed(round, other);
    advance(round, 0.8);
    assert.ok(round.gates.charge[gate] < half && round.gates.charge[other] > 0, 'the gate it has left runs empty, the other one fills');
    assert.ok(meanLine(round.flow) < line, 'the sparks in the gates are missing in the lanes');
    feed(round, gate);
    advance(round, 4);
    assert.deepEqual([round.right, round.wrong, round.gates], [1, 0, null]);
    assert.ok(riverFlow(round) > riverFlow({ right: 0, tired: 0 }), 'the river has grown');
});

test('gates take the river only when it is led on purpose and held: not from a finger that rests, not after it is lifted', () => {
    for (let seed = 1; seed <= 12; seed++) {
        // a finger that was leading the river when the gates came, rests there and trembles
        const rests = createRound({ subject: 'math', grade: 3, random: seeded(seed) });
        steer(rests, 0.31, true);
        while (!rests.gates) advance(rests, STEP);
        for (let i = 0; i < 16; i++) { steer(rests, i % 2 ? 0.33 : 0.31); advance(rests, 1); }
        assert.ok(rests.gates && rests.asked === 1 && rests.feeding === -1 && holding(rests), `seed ${seed}: a finger that rests chose a gate`);
        assert.deepEqual([...rests.gates.charge], [0, 0, 0, 0, 0]);
        steer(rests, 0.31 + 0.2); // led away: now the river fills the gate it points into
        advance(rests, 1);
        assert.equal(rests.feeding, sluiceOf(rests, rests.aim));
        advance(rests, 4);
        assert.equal(rests.right + rests.wrong, 1, `seed ${seed}`);

        // a thumb in the middle of a sweep across the lanes when the gates come: it goes on, stops and stays while the child reads
        const sweeps = createRound({ subject: 'math', grade: 3, random: seeded(seed) });
        steer(sweeps, 0.2, true);
        while (!sweeps.gates) { steer(sweeps, 0.2 + ((sweeps.t * 0.5) % 0.1)); advance(sweeps, STEP); }
        for (let x = sweeps.wish; x < 0.75; x += 0.012) { steer(sweeps, x); advance(sweeps, STEP); }
        advance(sweeps, 10);
        steer(sweeps, sweeps.wish + 0.02); // and trembles
        advance(sweeps, 2);
        assert.ok(sweeps.gates && sweeps.asked === 1 && sweeps.feeding === -1 && holding(sweeps), `seed ${seed}: a sweep that ended under a gate chose it`);
        assert.deepEqual([...sweeps.gates.charge], [0, 0, 0, 0, 0]);
        steer(sweeps, sweeps.wish - 0.2); // then it leads the river on purpose
        advance(sweeps, 5);
        assert.equal(sweeps.right + sweeps.wrong, 1, `seed ${seed}`);
        // a tap: the finger comes down on a gate and leaves again. Nothing is chosen, and what went in runs out
        const taps = createRound({ subject: 'math', grade: 3, random: seeded(seed) });
        while (!taps.gates || taps.gates.stands <= GATE_WAIT) advance(taps, STEP);
        steer(taps, sluiceX(taps, taps.gates.right), true);
        advance(taps, 0.9);
        assert.ok(taps.gates.charge[taps.gates.right] > 0 && !holding(taps), `seed ${seed}: the river goes in while the finger holds it`);
        release(taps);
        advance(taps, 10);
        assert.ok(taps.gates && taps.right + taps.wrong === 0 && holding(taps) && taps.feeding === -1, `seed ${seed}: a tap chose a gate`);
        assert.deepEqual([...taps.gates.charge], [0, 0, 0, 0, 0]);

        // a finger that comes down in the gates' first moment and stays: it counts as soon as that moment is over
        const early = createRound({ subject: 'math', grade: 3, random: seeded(seed) });
        while (!early.gates) advance(early, STEP);
        advance(early, 0.2);
        steer(early, sluiceX(early, early.gates.right), true);
        advance(early, 0.2);
        assert.equal(early.feeding, -1, 'new gates take nothing');
        while (early.gates) advance(early, STEP);
        assert.ok(early.right === 1 && early.t < 12, `seed ${seed}: ${early.t} s`);
    }
});
test('the right gate opens in bounded time from anywhere: tired sun, fluff at the sun, every number of gates, every place', () => {
    const seen = new Set();
    for (let seed = 1; seed <= 40; seed++) {
        const round = createRound({ subject: 'math', grade: 2 + (seed % 5), random: seeded(seed) });
        round.flow.line.fill(0);
        round.tired = TIRED.most;
        steer(round, seed % 2 ? 0.05 : 0.95); // the river points to the far side
        while (!round.gates) advance(round, STEP);
        const { right, texts } = round.gates;
        seen.add(`${texts.length} ${right}`);
        feed(round, right);
        const began = round.t;
        while (round.gates) advance(round, STEP);
        assert.deepEqual([round.right, round.wrong], [1, 0], `seed ${seed}`);
        assert.ok(round.t - began < 4.5, `seed ${seed}: ${texts.length} gates, the right one at ${right}: ${round.t - began} s`);
    }
    for (let many = LEAST; many <= MOST; many++) assert.ok([...seen].some((each) => each.startsWith(`${many} `)), `${many} gates were seen`);
    assert.ok(seen.size >= 9, `${seen.size} places`);
});
test('reading is free: while gates stand and no finger holds the river in one, the grey only holds, in every lane', () => {
    for (const seed of [1, 2, 3, 4]) {
        const round = createRound({ subject: 'german', grade: 4, random: seeded(seed) });
        while (!round.gates) advance(round, STEP);
        steer(round, laneX(seed % LANES));
        release(round); // the finger led the river somewhere and left the screen
        advance(round, 4); // what was in the air has landed
        assert.ok(holding(round));
        const before = lines(round), { tired, woken } = round;
        advance(round, 20);
        assert.ok(round.gates, 'the same gates still stand');
        for (const [lane, line] of lines(round).entries()) assert.ok(Math.abs(line - before[lane]) < 0.03, `seed ${seed} lane ${lane}: ${before[lane]} -> ${line}`);
        assert.deepEqual([round.tired, round.woken], [tired, woken]);
    }
    // not even with fluff at the sun in every lane: the sun does not get more tired while the child thinks
    const round = createRound({ subject: 'math', grade: 2, random: seeded(9) });
    while (!round.gates) advance(round, STEP);
    round.flow.line.fill(0);
    advance(round, 30);
    assert.equal(round.tired, 0);
});

test('the gates never close the whole valley: the river flows on through the opening in its lane, and that brings nothing', () => {
    const seen = new Set();
    for (let seed = 1; seed <= 12; seed++) {
        for (const top of [null, 1]) {
            const round = createRound({ subject: 'math', grade: 2 + (seed % 5), random: seeded(seed) });
            steer(round, laneX(seed % LANES), true);
            while (!round.gates) { round.untouched = 0; advance(round, STEP); }
            const { lane, texts } = round.gates;
            seen.add(lane);
            assert.equal(lane, seed % LANES, 'the opening is where the river was led');
            assert.equal(sluiceOf(round, laneX(lane)), -1);
            if (top) round.flow.line.fill(top); // even with the line at the source nothing gets through
            advance(round, 4); // what was in the air has landed
            const before = lines(round), { woken, tired } = round;
            let through = 0, crossed = 0;
            // a finger that rests in the opening, trembles there, or has left: the river goes on up its lane, past the gates
            for (let t = 0; t < 40; t += STEP) {
                if (seed % 3 === 0) steer(round, laneX(lane) + (t % 1 < 0.5 ? 0.02 : -0.02));
                else if (seed % 3 === 1 && t < STEP) steer(round, laneX(lane), true);
                advance(round, STEP);
                assert.ok(holding(round) && round.feeding === -1);
                for (let i = 0; i < round.flow.top; i++) {
                    if (round.flow.kind[i] !== EMBER || round.flow.y[i] < round.row.y - 0.01 || round.flow.y[i] > round.row.y + 0.01) continue;
                    crossed += 1;
                    if (Math.abs(round.flow.x[i] - laneX(lane)) < OPENING / 2) through += 1;
                }
            }
            assert.ok(crossed > 100 && through === crossed, `seed ${seed}: ${through} of ${crossed} sparks at the row are in the opening`);
            assert.ok(round.gates && round.gates.texts === texts && round.asked === 1, 'the same gates still stand');
            assert.deepEqual([...round.gates.charge], [0, 0, 0, 0, 0]);
            assert.deepEqual([round.woken, round.tired], [woken, tired], `seed ${seed}: the river beside the gates woke the grey`);
            for (const [at, line] of lines(round).entries()) assert.ok(line <= before[at] + 0.03, `seed ${seed} lane ${at}: ${before[at]} -> ${line}`);
        }
    }
    assert.equal(seen.size, LANES);
    // a finger that came down in another lane a moment before the gates: the opening is there, the river goes on turning to it
    for (const [from, lane] of [[0, 2], [2, 0], [1, 0], [0, 1]]) {
        const round = createRound({ subject: 'math', grade: 3, random: seeded(7) });
        steer(round, laneX(from), true);
        while (round.next > 0.15) { round.untouched = 0; advance(round, STEP); }
        steer(round, laneX(lane), true);
        while (!round.gates) advance(round, STEP);
        assert.equal(round.gates.lane, lane, `from lane ${from} to ${lane}`);
        steer(round, laneX(lane) + 0.01); // the finger rests there and trembles
        advance(round, 6);
        assert.ok(holding(round) && round.feeding === -1 && round.asked === 1 && round.gates.charge.every((charge) => charge === 0), `from lane ${from} to ${lane}: a gate under a resting finger`);
    }
    // who only ever leads the river through the opening never wins: every set goes by unanswered
    for (const seed of [1, 2, 3]) {
        const round = createRound({ subject: 'math', grade: 3, random: seeded(seed) });
        while (!round.done) {
            assert.ok(round.t < 2000);
            steer(round, round.gates ? laneX(round.gates.lane) : laneX(farthest(round)), !round.gates);
            advance(round, STEP);
        }
        assert.deepEqual([round.won, round.right, round.wrong], [false, 0, 0], `seed ${seed}: ${round.ending}`);
    }
});

test('there is no clock on a task: who thinks for long without a touch can still answer it', () => {
    for (const thinks of [50, 85]) {
        const round = createRound({ subject: 'math', grade: 3, random: seeded(6) });
        while (!round.gates) advance(round, STEP);
        const before = meanLine(round.flow), { right } = round.gates;
        advance(round, thinks);
        assert.ok(!round.done && round.gates && round.asked === 1, `${thinks} s: ${round.ending}`);
        assert.ok(meanLine(round.flow) > before - 0.12, `the line fell from ${before} to ${meanLine(round.flow)}`);
        feed(round, right);
        advance(round, 4);
        assert.equal(round.right, 1);
    }
    // then the answer is shown and new gates come; only after two sets without a touch the round ends
    const round = createRound({ subject: 'math', grade: 3, random: seeded(6) });
    advance(round, 100);
    assert.deepEqual([round.done, round.skipped, round.asked], [false, 1, 2]);
});

test('for the first time the gates and the grey wait until the river was moved once', () => {
    const round = createRound({ subject: 'math', grade: 1, random: seeded(1), hold: true });
    advance(round, 20);
    assert.equal(round.asked, 0);
    // the river arrives before the first fluff does: its lane goes up a little and stays there
    for (const [lane, line] of lines(round).entries()) assert.ok(Math.abs(line - START_LINE) < (lane === 1 ? 0.15 : 0.03), `lane ${lane} moved to ${line}`);
    assert.equal(round.tired, 0);
    steer(round, 0.7);
    advance(round, 4);
    assert.equal(round.asked, 1);
});

test('fluff that lands on the sun makes it tired and the river thinner, never by more than a share; pushed away, it wakes', () => {
    const round = createRound({ subject: 'math', grade: 3, random: seeded(5) });
    const fresh = riverFlow(round), notes = [];
    round.next = 1e9; // no gates in this valley
    steer(round, laneX(1));
    for (let i = 0; i < 60 * 9; i++) {
        round.flow.line.fill(0, 0, LANE); // the fluff of the left lane stands at the sun
        advance(round, STEP);
        notes.push(...round.notes.splice(0).map((note) => note.type));
    }
    assert.ok(round.tired > 0.1 && round.tired < TIRED.most && notes.includes('tired'), `tired ${round.tired}`);
    assert.ok(Math.abs(riverFlow(round) - fresh * (1 - round.tired)) < 1e-9);
    // however long it lasts
    const long = createRound({ subject: 'math', grade: 3, random: seeded(5) });
    long.next = 1e9;
    for (let i = 0; i < 60 * 60; i++) { long.flow.line.fill(0); advance(long, STEP); }
    assert.equal(long.tired, TIRED.most);
    assert.ok(riverFlow(long) >= fresh * 0.5, 'half the river always stays');
    // the river pushes the fluff away from the sun: after a moment the sun is fresh again
    long.notes.length = 0;
    for (let i = 0; i < 60 * 12; i++) { long.flow.line.fill(0.3); advance(long, STEP); }
    assert.equal(long.tired, 0);
    assert.ok(long.notes.some((note) => note.type === 'rested'));
    // and a right gate wakes it at once
    const gated = createRound({ subject: 'math', grade: 3, random: seeded(6) });
    while (!gated.gates) advance(gated, STEP);
    gated.tired = TIRED.most;
    feed(gated, gated.gates.right);
    while (gated.gates) advance(gated, STEP);
    assert.deepEqual([gated.right, gated.tired], [1, 0]);
});

test('sparks only get through where a lane stands at the source; they tickle the grey, and enough of them wake it', () => {
    const round = createRound({ subject: 'math', grade: 3, random: seeded(4) });
    round.next = 1e9; // no gates in this valley
    steer(round, laneX(0));
    for (let i = 0; i < 60 * 30; i++) {
        round.flow.line.fill(START_LINE, LANE); // somebody looks after the other lanes
        advance(round, STEP);
    }
    assert.equal(round.woken, 0, 'the river alone holds a lane, it does not get through');
    assert.ok(laneLine(round.flow, 0) < 0.95 && laneLine(round.flow, 0) > 0.5, `the lane stands at ${laneLine(round.flow, 0)}`);
    const told = [];
    for (let i = 0; i < 60 * 60 && !round.done; i++) {
        round.flow.line.fill(1, 0, LANE); // as after right gates: the left lane stands at the source
        round.right = 4;
        advance(round, STEP);
        told.push(...round.notes.splice(0).filter((note) => note.type === 'woke').map((note) => note.thirds));
    }
    assert.deepEqual([round.done, round.won, round.ending], [true, true, 'won']);
    assert.ok(round.woken >= SOURCE.wake);
    assert.deepEqual(told, [1, 2]);
});

test('a right gate gives what the valley needs: a river fanned out over all lanes while one needs help, a strong narrow beam otherwise', () => {
    const after = (prepare) => {
        const round = createRound({ subject: 'math', grade: 3, random: seeded(7) });
        while (!round.gates) advance(round, STEP);
        prepare(round);
        const wanted = giftFor(round);
        feed(round, round.gates.right);
        let given = null;
        while (round.gates) { advance(round, STEP); given = round.notes.find((note) => note.gift)?.gift ?? given; round.notes.length = 0; }
        steer(round, laneX(2));
        const before = lines(round);
        advance(round, 3.2);
        return { wanted, given: given.id, label: given.label, rose: lines(round).map((line, lane) => line - before[lane]) };
    };
    const safe = after((round) => round.flow.line.fill(0.4));
    assert.deepEqual([safe.wanted, safe.given, safe.label], ['focus', 'focus', 'Stark!']);
    assert.ok(safe.rose[2] > 0.3 && safe.rose[0] < 0 && safe.rose[1] < 0, `the beam goes up the lane the child points to: ${safe.rose}`);
    for (const needs of [(round) => { round.flow.line.fill(0.4); round.flow.line.fill(0.05, 0, LANE); }, (round) => { round.flow.line.fill(0.4); round.tired = TIRED.most; }]) {
        const helped = after(needs);
        assert.deepEqual([helped.wanted, helped.given, helped.label], ['spread', 'spread', 'Breit!']);
        assert.ok(helped.rose.every((rise) => rise > 0.03), `every lane goes up: ${helped.rose}`);
    }
});

test('nothing is ever lost for good: from the very bottom and with a tired sun, right gates in a row still win', () => {
    for (const grade of [1, 3, 5, 13]) {
        for (let seed = 1; seed <= 25; seed++) {
            for (const moves of ['sweeps', 'still']) {
                const result = play('knows', { grade, seed, skill: 1, moves, prepare: (round) => { round.flow.line.fill(0); round.tired = TIRED.most; } });
                assert.ok(result.won && result.right <= 8, `grade ${grade} seed ${seed} ${moves}: ${JSON.stringify(result)}`);
            }
        }
    }
});

// ---- whole rounds ----

test('who does nothing never wins, and the round ends by itself', () => {
    for (const grade of GRADES) {
        for (const result of many('idle', 3, { grade })) {
            assert.deepEqual([result.won, result.ending], [false, 'waited'], `grade ${grade}`);
            assert.ok(result.t < 200 && result.river >= 5, `the sun is never swallowed: ${result.t} s, river ${result.river}`);
        }
    }
});

test('who moves blindly or guesses seldom wins, in every grade', () => {
    for (const [kind, skill, moves] of [['blind'], ['knows', 'guess', 'sweeps'], ['knows', 'guess', 'still']]) {
        const all = GRADES.map((grade) => many(kind, 14, { grade, skill, moves }));
        // what got through to the source stays there, so a child that guesses wins a round now and then: about one in ten
        const [most, mostly] = kind === 'blind' ? [0.22, 0.06] : [0.3, 0.12];
        for (const [i, results] of all.entries()) assert.ok(share(results, (each) => each.won) <= most, `${kind} ${moves} grade ${GRADES[i]}: ${share(results, (each) => each.won)}`);
        assert.ok(share(all.flat(), (each) => each.won) <= mostly, `${kind} ${moves}: ${share(all.flat(), (each) => each.won)}`);
    }
});

test('a round has enough to work out: who knows most is asked eight sets of gates, and who knows seven in ten still wins more often than not', () => {
    for (const grade of [1, 2, 3, 4, 7, 9, 13]) {
        const knows = many('knows', 24, { grade, skill: 0.88 }), learns = many('knows', 24, { grade, skill: 0.7 });
        assert.ok(middle(knows.map((each) => each.asked)) >= 8, `grade ${grade}: ${middle(knows.map((each) => each.asked))} sets`);
        assert.ok(share(learns, (each) => each.won) > 0.5, `grade ${grade}: seven in ten win ${share(learns, (each) => each.won)}`);
    }
});

test('who answers most tasks rightly wins nearly always, in one to a little over two minutes, with ups and downs', () => {
    const all = [];
    for (const subject of ['math', 'german', 'english', 'italian']) {
        for (const grade of GRADES.filter((each) => each >= (['math', 'german'].includes(subject) ? 1 : 3))) {
            const results = many('knows', 12, { subject, grade, skill: 0.88 }), label = `${subject} ${grade}`, seconds = middle(results.map((each) => each.t));
            all.push(...results);
            assert.ok(share(results, (each) => each.won) >= 0.75, `${label}: ${share(results, (each) => each.won)}`);
            assert.ok(seconds >= 55 && seconds <= 130, `${label}: ${seconds} s`); // long questions take their time to read
            assert.ok(Math.max(...results.map((each) => each.asked)) <= ASKED, label);
        }
    }
    assert.ok(share(all, (each) => each.won) >= 0.93, `${share(all, (each) => each.won)}`);
    assert.ok(middle(all.map((each) => each.drop)) >= 0.15, `the line falls back by ${middle(all.map((each) => each.drop))}`);
});

test('a child that only taps the gates and never leads the river wins as well; its sun gets tired, and the gates help it up again', () => {
    const all = GRADES.flatMap((grade) => many('knows', 10, { grade, skill: 0.88, moves: 'still' }));
    assert.ok(share(all, (each) => each.won) >= 0.85, `${share(all, (each) => each.won)}`);
    assert.ok(share(all, (each) => each.tired > 0.05) >= 0.4, `the fluff reaches the sun when nobody looks after the lanes: ${share(all, (each) => each.tired > 0.05)}`);
});

// ---- the dragon's power ----

const KINDS = Object.keys(EMBER_POWERS);
const mean = (list, of) => list.reduce((sum, each) => sum + of(each), 0) / list.length;
const inAir = (round, kinds) => { let count = 0; for (let i = 0; i < round.flow.top; i++) if (kinds.includes(round.flow.kind[i])) count += 1; return count; };
const heights = (round, lane) => { const all = []; for (let i = 0; i < round.flow.top; i++) if (round.flow.kind[i] === FLUFF && (lane === undefined || laneOf(round.flow.x[i]) === lane)) all.push(round.flow.y[i]); return all; };
/** A round that has run for a while with the river in the middle lane, and whose power is ready. */
function readied(kind, seconds = 12) {
    const round = createRound({ subject: 'math', grade: 3, random: seeded(5), power: kind });
    steer(round, laneX(1));
    round.next = 1e9; // no gates come in between
    round.untouched = 0;
    for (let t = 0; t < seconds; t += STEP) { round.untouched = 0; advance(round, STEP); }
    round.power.ready = true;
    round.notes.length = 0;
    return round;
}
const run = (round, seconds) => { for (let t = 0; t < seconds - 1e-9; t += STEP) { round.untouched = 0; advance(round, STEP); } };

test('every kind of dragon has a power: a word, what it does in the valley, and a line for the child', () => {
    assert.deepEqual(Object.keys(POWERS).sort(), Object.keys(CATEGORIES).sort());
    assert.deepEqual(KINDS.sort(), Object.keys(CATEGORIES).sort());
    for (const kind of KINDS) {
        assert.ok(POWERS[kind].word && POWERS[kind].can.length <= 60, kind);
        assert.ok(EMBER_POWERS[kind].seconds > 0, kind);
        assert.ok(EMBER_TEXT.power[kind].startsWith(`${POWERS[kind].word}!`) && EMBER_TEXT.power[kind].length <= 61, kind);
        assert.ok(EMBER_TEXT.power.ready(POWERS[kind].word).length <= 61, kind);
    }
    assert.equal(createRound({ subject: 'math', grade: 3, random: seeded(1), power: 'moon' }).power.kind, null, 'an unknown kind has none');
});

test('the power is ready after right gates, waits for its tap, and is not earned twice', () => {
    const round = createRound({ subject: 'math', grade: 3, random: seeded(3), power: 'ice' });
    steer(round, 0.5);
    assert.equal(usePower(round), false, 'nothing to use at the start');
    const ready = [];
    for (let gates = 1; gates <= POWER_NEEDS + 2; gates++) {
        while (!round.gates) advance(round, STEP);
        feed(round, round.gates.right);
        while (round.gates) advance(round, STEP);
        ready.push(round.power.ready);
        if (round.done) break;
    }
    assert.deepEqual(ready.slice(0, POWER_NEEDS), [...Array(POWER_NEEDS - 1).fill(false), true]);
    assert.ok(ready.every((each, i) => i < POWER_NEEDS - 1 || each), 'it waits');
    assert.equal(round.notes.filter((note) => note.type === 'ready').length, 1, 'told once');
    assert.equal(round.power.earned, POWER_NEEDS, 'more right gates are not saved up while it waits');
    // a finger that was on its way to the lane when the button lit does not set it off
    const fresh = createRound({ subject: 'math', grade: 3, random: seeded(3), power: 'ice' });
    steer(fresh, 0.5);
    while (!fresh.power.ready) {
        if (fresh.gates && fresh.feeding < 0) feed(fresh, fresh.gates.right);
        advance(fresh, STEP);
    }
    assert.equal(usePower(fresh), false, 'not in its first moment');
    assert.equal(fresh.power.ready, true);
    for (let t = 0; t < POWER_WAIT + 2 * STEP; t += STEP) advance(fresh, STEP);
    assert.equal(usePower(fresh), true);
    assert.equal(usePower(round), true);
    assert.deepEqual([round.power.ready, round.power.earned, round.power.used], [false, 0, 1]);
    assert.equal(usePower(round), false, 'one tap, one power');
    if (!round.done) {
        advance(round, STEP);
        assert.equal(round.power.now, 'ice');
    }
    // wrong gates bring nothing
    const other = createRound({ subject: 'math', grade: 3, random: seeded(4), power: 'fire' });
    steer(other, 0.5);
    while (!other.done) {
        if (other.gates && other.feeding < 0) feed(other, (other.gates.right + 1) % other.gates.texts.length);
        other.untouched = 0;
        advance(other, STEP);
    }
    assert.deepEqual([other.right, other.power.earned, other.power.ready], [0, 0, false]);
});

test('a round in which the power is never tapped runs exactly as one without a power', () => {
    for (const [i, kind] of KINDS.entries()) {
        const options = { grade: 2 + i * 2, seed: 40 + i, skill: 0.8, moves: i % 2 ? 'still' : 'sweeps' };
        const { used, ...with_ } = play('knows', { ...options, power: kind, uses: 'never' }), { used: none, ...without } = play('knows', options);
        assert.deepEqual(with_, without, kind);
        assert.deepEqual([used, none], [0, 0]);
    }
});

test('the power belongs to the lanes: tapped during a task it waits until the gates have gone, and it rests when new ones come', () => {
    for (const kind of KINDS) {
        const round = readied(kind), twin = readied(kind); // the twin's child does not tap
        for (const each of [round, twin]) {
            each.next = 0;
            advance(each, STEP);
        }
        assert.ok(round.gates && holding(round), kind);
        assert.equal(usePower(round), true, kind);
        run(round, 3);
        run(twin, 3);
        assert.deepEqual([round.power.wanted, round.power.left, round.power.now], [true, 0, null], `${kind} waits`);
        assert.deepEqual([lines(round), round.tired, inAir(round, [FLUFF, CLOUD])], [lines(twin), twin.tired, inAir(twin, [FLUFF, CLOUD])], `${kind}: reading is as it was, the tap gives nothing yet`);
        feed(round, round.gates.right);
        while (round.gates) { advance(round, STEP); assert.equal(round.power.now, null, `${kind}: not while the gate is filled`); }
        advance(round, STEP);
        assert.deepEqual([round.power.now, round.power.wanted], [kind, false], `${kind} starts when the gates have gone`);
        assert.ok(round.notes.some((note) => note.type === 'power' && note.kind === kind));
        // new gates: what is left of it rests
        run(round, 0.5);
        round.next = 0;
        advance(round, STEP);
        const left = round.power.left;
        assert.ok(round.gates && left > 0, kind);
        run(round, 2);
        assert.deepEqual([round.power.left, round.power.now], [left, null], `${kind} rests`);
    }
});

test('ice: the grey sends nothing and its fluff stands still, then it goes on', () => {
    const round = readied('ice'), before = heights(round), lines0 = lines(round);
    assert.ok(before.length > 10);
    usePower(round);
    run(round, EMBER_POWERS.ice.seconds - 0.1);
    const frozen = heights(round);
    assert.deepEqual(frozen.slice(0, 5), before.filter((y) => frozen.includes(y)).slice(0, 5), 'fluff in the air has not moved');
    assert.ok(frozen.length <= before.length, 'none came');
    assert.ok(lines(round).every((line, lane) => line >= lines0[lane] - 1e-6), 'no line fell');
    assert.ok(lines(round)[1] > lines0[1] + 0.1, `the river pushes on alone: ${lines0[1]} -> ${lines(round)[1]}`);
    run(round, 1.5);
    assert.equal(round.power.now, null);
    assert.ok(round.notes.some((note) => note.type === 'spent'));
    assert.ok(heights(round).some((y) => !frozen.includes(y)), 'the fluff moves again');
});

test('fire: every spark of the river counts for more in the lanes', () => {
    const plain = readied('fire'), strong = readied('fire');
    usePower(strong);
    const through = [plain, strong].map((round) => { const start = round.woken + lines(round)[1] * 1000; run(round, EMBER_POWERS.fire.seconds); return round.woken + lines(round)[1] * 1000 - start; });
    assert.ok(through[1] > through[0] + 20, `${through}`);
    run(strong, 0.1);
    assert.equal(strong.power.now, null, 'and then it is over');
});

test('water: the river flows up all lanes at once', () => {
    const plain = readied('water'), wide = readied('water'), before = lines(wide);
    usePower(wide);
    run(plain, EMBER_POWERS.water.seconds + 0.8);
    run(wide, EMBER_POWERS.water.seconds + 0.8);
    for (const lane of [0, 2]) assert.ok(lines(wide)[lane] > lines(plain)[lane] + 0.05, `lane ${lane}: ${lines(plain)[lane]} without, ${lines(wide)[lane]} with (${before[lane]} before)`);
});

test('forest: tendrils hold the fluff of the lane the river is in, the other lanes go on', () => {
    const round = readied('forest'), mine = heights(round, 1), others = heights(round, 0);
    usePower(round);
    run(round, 1);
    assert.equal(round.power.lane, 1);
    assert.deepEqual(heights(round, 1).slice(0, 4), mine.filter((y) => heights(round, 1).includes(y)).slice(0, 4), 'held');
    assert.ok(heights(round, 0).some((y) => !others.includes(y)), 'the fluff of the next lane moves');
});

test('desert: the wind takes all fluff out of the air, and a cloud with it', () => {
    const round = readied('desert');
    round.cloud.left = 5;
    assert.ok(inAir(round, [FLUFF, CLOUD]) > 10);
    const sparks = inAir(round, [EMBER]);
    usePower(round);
    advance(round, STEP);
    assert.equal(inAir(round, [FLUFF, CLOUD]), 0);
    assert.ok(inAir(round, [EMBER]) >= sparks - 3, 'the sparks stay');
    assert.equal(round.cloud.left, 0);
    run(round, EMBER_POWERS.desert.seconds - 0.1);
    assert.equal(inAir(round, [FLUFF, CLOUD]), 0, 'and it blows for a moment');
    run(round, 1.2);
    assert.ok(inAir(round, [FLUFF]) > 3, 'then the grey sends fluff again');
});

test('sky: stars fall on the line of the lane that stood lowest, beside the river, and nothing flies for them', () => {
    const plain = readied('sky', 25), starry = readied('sky', 25); // the two lanes without the river have long reached the sun
    const before = lines(starry), low = before.indexOf(Math.min(...before));
    assert.notEqual(low, 1, `the river holds the middle lane: ${before}`);
    usePower(starry);
    let most = 0;
    for (let t = 0; t < EMBER_POWERS.sky.seconds - 0.05; t += STEP) {
        run(plain, STEP);
        run(starry, STEP);
        assert.equal(starry.power.now, 'sky');
        most = Math.max(most, inAir(starry, [EMBER]) - inAir(plain, [EMBER]));
    }
    assert.equal(starry.power.lane, low, 'it stays in the lane it chose');
    assert.ok(most < 8, `the stars need no packets: ${most}`);
    assert.ok(lines(starry)[low] > lines(plain)[low] + 0.08, `lane ${low}: ${lines(plain)[low]} without, ${lines(starry)[low]} with`);
    assert.ok(Math.abs(lines(starry)[1] - lines(plain)[1]) < 0.05, `the river goes on where it was led: ${lines(plain)[1]} and ${lines(starry)[1]}`);
    const other = 2 - low;
    assert.ok(Math.abs(lines(starry)[other] - lines(plain)[other]) < 0.03, 'the third lane gets none');
    run(starry, 0.2);
    assert.equal(starry.power.now, null, 'and then it is over');
});

test('mountain: a rock before the sun – it wakes at once, no fluff lands on it, no line stands low', () => {
    const round = readied('mountain', 25); // the two lanes without the river have long reached the sun
    assert.ok(lines(round)[0] < 0.02 && round.tired > 0.2, `${lines(round)}, tired ${round.tired}`);
    usePower(round);
    advance(round, STEP);
    assert.equal(round.tired, 0);
    for (let t = 0; t < EMBER_POWERS.mountain.seconds - 0.1; t += STEP) {
        run(round, STEP);
        assert.ok(round.tired === 0 && Math.min(...round.flow.line) >= EMBER_POWERS.mountain.least - 1e-6, `at ${t} s`);
    }
    run(round, 20);
    assert.ok(round.tired > 0.1, 'when the rock has gone, the lanes want looking after again');
});

test('right answers go on deciding: who guesses or moves blindly and taps the power at once wins as seldom as before, who does nothing never', () => {
    const won = (results) => share(results, (each) => each.won);
    const guessed = {}, blind = [];
    for (const kind of KINDS) {
        guessed[kind] = GRADES.flatMap((grade) => many('knows', 5, { grade, skill: 'guess', moves: grade % 2 ? 'still' : 'sweeps', power: kind }));
        blind.push(...GRADES.flatMap((grade) => many('blind', 2, { grade, power: kind })));
        assert.ok(won(guessed[kind]) <= 0.2, `${kind}: ${won(guessed[kind])}`);
        for (const result of many('idle', 2, { grade: 4, power: kind })) assert.deepEqual([result.won, result.used], [false, 0], kind);
    }
    const all = Object.values(guessed).flat();
    assert.ok(won(all) <= 0.13, `guessing with a power: ${won(all)}`);
    assert.ok(mean(all, (each) => each.used) > 0.3, 'they did use it');
    assert.ok(won(blind) <= 0.06, `blind with a power: ${won(blind)}`);
});

test('no kind of dragon is clearly stronger than another, and a child that knows is still asked its tasks', () => {
    const won = (results) => share(results, (each) => each.won);
    const half = (power) => GRADES.flatMap((grade) => many('knows', 6, { grade, skill: 0.6, moves: grade % 2 ? 'sweeps' : 'still', power }));
    const good = (power) => GRADES.flatMap((grade) => many('knows', 3, { grade, skill: 0.88, power }));
    const none = { half: half(), good: good() }, shares = {};
    for (const kind of KINDS) {
        const results = half(kind), able = good(kind);
        shares[kind] = won(results);
        assert.ok(shares[kind] >= won(none.half) - 0.03 && shares[kind] <= won(none.half) + 0.16, `${kind} helps a little: ${shares[kind]} against ${won(none.half)}`);
        assert.ok(mean(able, (each) => each.asked) >= mean(none.good, (each) => each.asked) - 0.7, `${kind}: ${mean(able, (each) => each.asked)} tasks against ${mean(none.good, (each) => each.asked)}`);
        assert.ok(Math.max(...results.map((each) => each.most), ...able.map((each) => each.most)) < PACKETS, `${kind}: the pool of packets holds`);
    }
    const spread = Math.max(...Object.values(shares)) - Math.min(...Object.values(shares));
    assert.ok(spread <= 0.12, `${JSON.stringify(shares)}`);
});

test('the pool of packets is never used up, and nothing is thrown away', () => {
    for (const kind of ['blind', 'knows']) for (const result of many(kind, 30, { grade: 6, skill: 1 })) assert.ok(result.most < PACKETS * 0.8, `${result.most} packets`);
});

// ---- where things lie on the screen ----

test('the gates stand in one row beside the river\'s way, under the beam with the task: apart, on the screen and in reach on every phone', () => {
    // upright phones, and phones held sideways: there the lanes are 480 px wide, in the middle of a wider window
    for (const [width, height, top, across] of [[246, 437, 96], [277, 492, 100], [320, 568, 110], [360, 640, 120], [360, 780, 120], [384, 832, 120], [412, 915, 120], [480, 900, 120], [480, 300, 62, 640], [480, 320, 62, 568], [480, 360, 62, 780], [480, 412, 62, 915]]) {
        const layout = layoutOf(width, height, top, across), { row, beam } = layout, label = `${width}x${height}`;
        assert.ok(beam.top >= top && beam.top + beam.height === row.top && beam.height === BEAM_HIGH && row.height === GATE_HIGH, `${label}: the beam lies on the row, under the bubble`);
        assert.ok(row.top + row.height <= layout.lowY && layout.sunY - row.top >= 90, `${label}: the row stands over the end of the lanes, ${layout.sunY - row.top} px over the sun`);
        assert.ok(row.top + row.height + 12 <= layout.power.top, `${label}: the row touches the power's button`);
        if (height >= 430) assert.ok(row.top > height * 0.4 && beam.top > layout.topY + 30, `${label}: in reach of a thumb, clear of the source`);
        const room = gatesAcross(layout, MOST);
        assert.ok(room.every((many) => many >= (width < 300 ? 2 : 3)) && Math.max(...room) >= (width < 300 ? 3 : 4), `${label}: ${room} gates have room`);
        for (let lane = 0; lane < LANES; lane++) {
            for (let many = LEAST; many <= room[lane]; many++) {
                const boxes = sluiceBoxes(layout, many, lane), round = { row: rowOf(layout), gates: { texts: new Array(many), lane } };
                assert.equal(boxes.length, many);
                // the river's way stays open: no gate stands in it, and a finger there chooses none
                const way = [(laneX(lane) - OPENING / 2) * width, (laneX(lane) + OPENING / 2) * width];
                assert.equal(sluiceOf(round, laneX(lane)), -1, `${label}: the opening in lane ${lane} is a gate`);
                for (const [i, box] of boxes.entries()) {
                    assert.ok(box.width >= 48 - 1e-6 && box.height >= 48, `${label}: gate ${i} of ${many} beside lane ${lane} is ${box.width} px wide`);
                    assert.ok(box.left >= 6 - 1e-9 && box.left + box.width <= width - 6 + 1e-9, `${label}: gate ${i} of ${many} is on the picture`);
                    assert.ok(box.left + box.width <= way[0] + 1e-6 || box.left >= way[1] - 1e-6, `${label}: gate ${i} of ${many} stands in the river's way in lane ${lane}`);
                    if (i) assert.ok(box.left - (boxes[i - 1].left + boxes[i - 1].width) >= (width < 300 ? 2 : 6) - 1e-6, `${label}: gates touch`);
                    // where a finger on the gate sends the river is that gate for the round
                    assert.equal(sluiceOf(round, (box.left + box.width / 2) / width), i, `${label}: gate ${i} of ${many}`);
                    assert.ok(Math.abs(sluiceX(round, i) * width - (box.left + box.width / 2)) <= 3, `${label}: gate ${i} of ${many}`);
                }
            }
        }
        const { y } = rowOf(layout);
        assert.ok(y > LINE_LOW && y < 0.7 && Math.abs(screenY(layout, y) - (row.top + row.height / 2)) < 1e-6, `${label}: the row stands at ${y} of the valley`);
        assert.ok(layout.left === ((across ?? width) - width) / 2 && layout.across === (across ?? width), label);
        assert.ok(layout.lowY - layout.topY >= (height >= 430 ? 130 : 60), `${label}: ${layout.lowY - layout.topY} px between the sun's end of the lanes and the source`);
        assert.ok(screenY(layout, 0) === layout.sunY && Math.abs(screenY(layout, 1) - layout.topY) < 1e-6 && Math.abs(screenY(layout, LINE_LOW) - layout.lowY) < 1e-6);
        for (const each of [0, 0.05, LINE_LOW, 0.5, 1]) assert.ok(Math.abs(valleyY(layout, screenY(layout, each)) - each) < 1e-9);
    }
    assert.ok(ROW.y > LINE_LOW && ROW.left < 0.05 && ROW.right > 0.95);
});
test('the button of the dragon\'s power lies in the corner beside the sun: large enough, on the screen, clear of the gates, the sun and the lamps', () => {
    // the lanes are 480 px wide at most on a phone or a tablet
    for (const [width, height, top] of [[246, 437, 150], [277, 492, 160], [320, 568, 180], [360, 640, 190], [412, 915, 190], [480, 320, 82], [480, 300, 82], [480, 900, 190]]) {
        const layout = layoutOf(width, height, top), { power } = layout, boxes = [0, 1, 2].flatMap((lane) => sluiceBoxes(layout, MOST, lane)), label = `${width}x${height}`;
        assert.ok(power.width >= 48 && power.height >= 48, label);
        assert.ok(power.left + power.width <= width - 6 && power.top + power.height <= height - 20, `${label}: on the screen, over the lamps`);
        assert.ok(power.left >= layout.sunX + 44, `${label}: ${power.left - layout.sunX} px beside the middle of the sun`);
        for (const box of boxes) assert.ok(box.top + box.height + 12 <= power.top || box.left + box.width + 12 <= power.left, `${label}: a gate is near`);
        assert.ok(power.top >= layout.lowY - 12, `${label}: under the lanes, where no line and no gate is`);
        assert.ok(powerAt(layout, power.left + 30, power.top + 30) && !powerAt(layout, layout.sunX, power.top + 30) && !powerAt(layout, power.left + 30, layout.lowY - 40), label);
    }
});

test('a slow phone paints fewer sparks, step by step, and a pause is no slow picture', () => {
    const pace = createPace();
    for (let i = 0; i < 500; i++) pace.add(16.7);
    assert.equal(pace.level, 0);
    for (let i = 0; i < 100; i++) pace.add(5000);
    assert.equal(pace.level, 0);
    for (let i = 0; i < 50; i++) pace.add(30);
    assert.equal(pace.level, 1);
    const slowStart = createPace();
    for (let i = 0; i < 14; i++) slowStart.add(100);
    for (let i = 0; i < 200; i++) slowStart.add(16.7);
    assert.equal(slowStart.level, 0, 'loading at the start says nothing');
    for (let i = 0; i < 1000; i++) pace.add(30);
    assert.equal(pace.level, LAST_LEVEL);
});

test('a word over an outer gate stays on the screen', () => {
    for (const width of [277, 320, 360, 412]) {
        for (const box of [LEAST, MOST].flatMap((many) => [0, 1, 2].flatMap((lane) => sluiceBoxes(layoutOf(width, 640, 120), many, lane)))) {
            for (const wide of [60, 160, 190]) {
                const middle = keptOnScreen(box.left + box.width / 2, wide, width);
                assert.ok(middle - wide / 2 >= 0 && middle + wide / 2 <= width, `${wide} px at ${width}: ${middle}`);
            }
        }
    }
    assert.equal(keptOnScreen(180, 60, 360), 180, 'a word with room stays where it is');
    assert.equal(keptOnScreen(100, 400, 360), 180, 'a word wider than the screen stands in the middle');
});

test('a narrow phone gets at most as many gates as have room for a finger each', () => {
    const { counts } = createRound({ subject: 'math', grade: 2, random: seeded(2) });
    assert.ok(Math.max(...counts) === MOST && Math.min(...counts) === LEAST && counts.length === ASKED, String(counts));
    // where fewer have room, every number that has room still comes about as often as the others
    for (let most = LEAST; most <= MOST; most++) {
        const row = fewer(counts, most), often = Array.from({ length: most - LEAST + 1 }, (_, i) => row.filter((count) => count === LEAST + i).length);
        assert.ok(row.length === ASKED && Math.max(...row) === most && Math.min(...row) === LEAST, `${most}: ${row}`);
        assert.ok(Math.max(...often) - Math.min(...often) <= 1, `${most}: ${often}`);
        for (const [i, count] of counts.entries()) if (count <= most) assert.equal(row[i], count);
    }
    // the round asks for as many as have room beside the opening in the lane the child leads the river to
    for (const [lane, most] of [3, 4, 2].entries()) {
        const round = createRound({ subject: 'math', grade: 2, random: seeded(4), most: [3, 4, 2] });
        const seen = [];
        while (!round.done && round.asked < ASKED) {
            steer(round, laneX(lane), !round.gates);
            const { asked } = round;
            advance(round, STEP);
            if (round.asked > asked) { seen.push(round.gates.texts.length); feed(round, round.gates.right); }
        }
        assert.ok(seen.length >= 5 && Math.max(...seen) <= most, `lane ${lane}: ${seen}`);
    }
});
